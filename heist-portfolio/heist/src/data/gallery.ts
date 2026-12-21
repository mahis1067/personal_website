// Drop square photos in public/photos/gallery-1.jpg ... gallery-5.jpg (add more entries freely)
export const GALLERY = [1, 2, 3, 4, 5].map((n) => ({ src: `/photos/gallery-${n}.jpg`, alt: `Gallery photo ${n}`, caption: "[EDIT] caption" }));
