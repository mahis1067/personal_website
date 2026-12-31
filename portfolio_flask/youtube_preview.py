"""Read-only YouTube metadata, without API keys or arbitrary outbound URLs."""

import json
import re
import time
from functools import lru_cache
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from flask import Blueprint, jsonify, request

youtube = Blueprint("youtube", __name__)
HOSTS = {
    "youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com",
    "youtube-nocookie.com", "www.youtube-nocookie.com", "youtu.be", "www.youtu.be",
}
VIDEO = re.compile(r"^[A-Za-z0-9_-]{11}$")
CHANNEL = re.compile(r"^UC[A-Za-z0-9_-]{22}$")


def identify(value):
    parsed = urlsplit(value)
    if parsed.scheme not in {"http", "https"} or parsed.netloc.lower() not in HOSTS:
        raise ValueError("Not a YouTube link")
    parts = parsed.path.strip("/").split("/")
    video = None
    if parsed.hostname in {"youtu.be", "www.youtu.be"}:
        video = parts[0]
    elif parts[0] == "watch":
        video = parse_qs(parsed.query).get("v", [""])[0]
    elif parts[0] in {"shorts", "embed", "live", "v"} and len(parts) == 2:
        video = parts[1]
    if video is not None and VIDEO.fullmatch(video):
        return "video", video
    if len(parts) in {1, 2} and re.fullmatch(r"@[\w.%-]+", parts[0]):
        return "channel", "/" + parts[0]
    if len(parts) == 2 and parts[0] in {"channel", "c", "user"}:
        if re.fullmatch(r"[\w.%-]+", parts[1]):
            return "channel", "/" + "/".join(parts)
    raise ValueError("This YouTube link is not a video or channel")


def read_url(url):
    # Every URL is built here from a validated ID/path, never from an arbitrary host.
    req = Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en"})
    with urlopen(req, timeout=5) as response:
        data = response.read(2_000_001)
    if len(data) > 2_000_000:
        raise ValueError("YouTube response too large")
    return data.decode("utf-8")


def video_item(video_id, title):
    return {
        "id": video_id,
        "title": title,
        "thumbnail": f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
    }


@lru_cache(maxsize=128)
def metadata(kind, key, cache_window):
    if kind == "video":
        query = urlencode({"url": f"https://www.youtube.com/watch?v={key}", "format": "json"})
        data = json.loads(read_url("https://www.youtube.com/oembed?" + query))
        return {"kind": kind, "title": data["title"], "videos": [video_item(key, data["title"])]}
    channel_id = key.removeprefix("/channel/")
    if not CHANNEL.fullmatch(channel_id):
        html = read_url("https://www.youtube.com" + key)
        match = re.search(r'"externalId"\s*:\s*"(UC[A-Za-z0-9_-]{22})"', html)
        if not match:
            raise ValueError("Channel ID unavailable")
        channel_id = match[1]
    feed = ElementTree.fromstring(read_url(
        "https://www.youtube.com/feeds/videos.xml?channel_id=" + channel_id
    ))
    atom = "{http://www.w3.org/2005/Atom}"
    yt = "{http://www.youtube.com/xml/schemas/2015}"
    videos = []
    for entry in feed.findall(atom + "entry")[:3]:
        video_id = entry.findtext(yt + "videoId", "")
        if VIDEO.fullmatch(video_id):
            videos.append(video_item(video_id, entry.findtext(atom + "title", "YouTube video")))
    return {"kind": kind, "title": feed.findtext(atom + "title", "YouTube channel"), "videos": videos}


@youtube.get("/api/youtube-preview")
def preview():
    try:
        kind, key = identify(request.args.get("url", ""))
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    try:
        result = metadata(kind, key, int(time.time() // 300))
    except (OSError, ValueError, KeyError, ElementTree.ParseError):
        return jsonify(error="YouTube preview unavailable. You can still open the original link."), 502
    response = jsonify(result)
    response.headers["Cache-Control"] = "public, max-age=300"
    return response
