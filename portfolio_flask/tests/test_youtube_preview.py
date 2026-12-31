import json
import unittest
from unittest.mock import patch

from app import app
from youtube_preview import identify, metadata


class YouTubePreviewTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        metadata.cache_clear()

    def test_video_formats(self):
        for value in [
            "https://www.youtube.com/watch?v=ya8pCMXY52s&t=12",
            "https://youtu.be/ya8pCMXY52s?si=test",
            "https://m.youtube.com/shorts/ya8pCMXY52s",
            "https://www.youtube.com/live/ya8pCMXY52s",
            "https://www.youtube-nocookie.com/embed/ya8pCMXY52s",
        ]:
            self.assertEqual(identify(value), ("video", "ya8pCMXY52s"))

    def test_rejects_arbitrary_urls_and_invalid_paths(self):
        for value in [
            "https://youtube.com.evil.test/watch?v=ya8pCMXY52s",
            "https://youtube.com@127.0.0.1/watch?v=ya8pCMXY52s",
            "http://127.0.0.1/", "javascript:alert(1)",
            "https://youtube.com:123/watch?v=ya8pCMXY52s",
            "https://youtube.com/watch?v=bad",
            "https://youtube.com/channel/../../test",
        ]:
            with self.subTest(value=value):
                self.assertEqual(self.client.get("/api/youtube-preview", query_string={"url": value}).status_code, 400)

    @patch("youtube_preview.read_url")
    def test_video_metadata_and_cache(self, read):
        read.return_value = json.dumps({"title": "osu-mania Game Cheat - CS50x final project"})
        for _ in range(2):
            response = self.client.get("/api/youtube-preview", query_string={"url": "https://youtu.be/ya8pCMXY52s"})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json["videos"][0]["id"], "ya8pCMXY52s")
        self.assertEqual(read.call_count, 1)

    @patch("youtube_preview.read_url")
    def test_channel_resolves_its_own_uploads(self, read):
        channel_id = "UCZAcDtINYuDdYVAbrjh-lEQ"
        read.side_effect = [
            '{"externalId":"' + channel_id + '"}',
            '<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015">'
            '<title>mahi</title><entry><title>Latest upload</title><yt:videoId>VSFYUprAOk0</yt:videoId></entry></feed>',
        ]
        response = self.client.get("/api/youtube-preview", query_string={"url": "https://www.youtube.com/@mahi.s1067"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["videos"][0]["id"], "VSFYUprAOk0")
        self.assertIn(channel_id, read.call_args.args[0])

    @patch("youtube_preview.read_url", side_effect=OSError("network unavailable"))
    def test_upstream_failure_is_a_fallback_not_server_error(self, read):
        response = self.client.get("/api/youtube-preview", query_string={"url": "https://youtu.be/ya8pCMXY52s"})
        self.assertEqual(response.status_code, 502)
        self.assertIn("original link", response.json["error"])


if __name__ == "__main__":
    unittest.main()
