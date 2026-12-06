/*
# Swap heavy video files for faster-starting versions

1. Plain-English explanation
- Several movies pointed at multi-gigabyte transfers, which made opening them slow. Each
  affected title now points at the smallest streamable derivative of the same film on the
  Internet Archive (same movie, smaller file — like choosing the "SD" version of a film).
  New sizes, each URL verified streamable (HTTP 206) before this migration:
  - His Girl Friday: 1765 MB -> 427 MB
  - The General: 469 MB -> 279 MB
  - The Last Man on Earth: 1262 MB -> 501 MB
  - The Little Shop of Horrors: 613 MB -> 202 MB
  - Nosferatu: 162 MB -> 72 MB
  - Night of the Living Dead: 388 MB -> 318 MB
  - Sintel: 101 MB -> 74 MB
  - Charade: 36801 MB -> 628 MB
  - The Cabinet of Dr. Caligari keeps the 720p file (723 MB) since the 1080p one was larger.
- Big Buck Bunny, Elephants Dream, Tears of Steel, The Kid, Dementia 13, and all series
  episodes already point at their smallest available versions and are unchanged.

2. Tables modified
- `titles`: video_url (and trailer_url where it matched) for 8 films.

3. Security
- No policy changes.

4. Important notes
- Sizes were read from Archive's public item metadata; the 36 GB Charade transfer was the
  worst offender and is now the "ia.mp4" web derivative.
*/

UPDATE titles SET
  video_url = 'https://archive.org/download/HisGirlFriday1940/seqhisgirlfridayfull1d_512kb.mp4',
  trailer_url = 'https://archive.org/download/HisGirlFriday1940/seqhisgirlfridayfull1d_512kb.mp4'
WHERE slug = 'his-girl-friday';

UPDATE titles SET
  video_url = 'https://archive.org/download/the-general-512kb/The_General_512kb.mp4',
  trailer_url = 'https://archive.org/download/the-general-512kb/The_General_512kb.mp4'
WHERE slug = 'the-general';

UPDATE titles SET
  video_url = 'https://archive.org/download/last-man-on-earth/LAST_MAN_ON_EARTH.mp4',
  trailer_url = 'https://archive.org/download/last-man-on-earth/LAST_MAN_ON_EARTH.mp4'
WHERE slug = 'the-last-man-on-earth';

UPDATE titles SET
  video_url = 'https://archive.org/download/1960TheLittleShopOfHorrors/1960%20%20The%20Little%20Shop%20Of%20Horrors.mp4',
  trailer_url = 'https://archive.org/download/1960TheLittleShopOfHorrors/1960%20%20The%20Little%20Shop%20Of%20Horrors.mp4'
WHERE slug = 'little-shop-of-horrors';

UPDATE titles SET
  video_url = 'https://archive.org/download/fw-murnaus-nosferatu-1922/FW%20Murnaus%20Nosferatu%201922.mp4',
  trailer_url = 'https://archive.org/download/fw-murnaus-nosferatu-1922/FW%20Murnaus%20Nosferatu%201922.mp4'
WHERE slug = 'nosferatu';

UPDATE titles SET
  video_url = 'https://archive.org/download/Night.Of.The.Living.Dead_1080p/NightOfTheLivingDead_DVD5_512kb.mp4',
  trailer_url = 'https://archive.org/download/Night.Of.The.Living.Dead_1080p/NightOfTheLivingDead_DVD5_512kb.mp4'
WHERE slug = 'night-of-the-living-dead';

UPDATE titles SET
  video_url = 'https://archive.org/download/Sintel/sintel-2048-stereo_512kb.mp4',
  trailer_url = 'https://archive.org/download/Sintel/sintel-2048-stereo_512kb.mp4'
WHERE slug = 'sintel';

UPDATE titles SET
  video_url = 'https://archive.org/download/charade_202604/Charade.ia.mp4',
  trailer_url = 'https://archive.org/download/charade_202604/Charade.ia.mp4'
WHERE slug = 'charade';
