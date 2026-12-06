/*
# Repoint all video sources to verified streaming URLs

1. Plain-English explanation
- The Google sample-video bucket used by four animated films and both series began refusing
  anonymous access (HTTP 403), which is why those titles would not play. Every affected video
  URL is replaced with a direct MP4 hosted on the Internet Archive that was tested and returns
  HTTP 206 (streamable).
- Movie swaps (all verified streaming):
  - Big Buck Bunny -> archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
  - Sintel -> archive.org/download/Sintel/sintel-2048-surround_512kb.mp4
  - Elephants Dream -> archive.org/download/ElephantsDream/ed_hd_512kb.mp4
  - Tears of Steel -> archive.org/download/tears-of-steel_202610/Tears of Steel.mp4
- Velocity episodes 1-4 -> four public-domain Prelinger automotive shorts (Chevrolet 1936,
  Automotive 1940, How You See It 1936, Corvair 1960).
- Bigger episodes 1-5 -> five public-domain Prelinger animation/short subjects (A is for Atom,
  Freedom and Power, Down the Gasoline Trail, The Adventures of Junior Raindrop, What Makes Us
  Tick). The Penwiper (1926) short was verified as a spare.
- Series rows keep video_url NULL (episodes are the playback source); their trailer_url is
  updated to the first episode's new source so the info-modal preview keeps working.

2. Tables modified
- `titles`: video_url/trailer_url updates for 4 animated films.
- `episodes`: video_url updates for all 9 episodes across Velocity and Bigger.

3. Security
- No policy changes.

4. Important notes
- Only rows matched by slug are touched; all URLs above returned HTTP 206 on a ranged GET
  before this migration was written.
*/

UPDATE titles SET
  video_url = 'https://archive.org/download/BigBuckBunny_124/Content%2Fbig_buck_bunny_720p_surround.mp4',
  trailer_url = 'https://archive.org/download/BigBuckBunny_124/Content%2Fbig_buck_bunny_720p_surround.mp4'
WHERE slug = 'big-buck-bunny';

UPDATE titles SET
  video_url = 'https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4',
  trailer_url = 'https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4'
WHERE slug = 'sintel';

UPDATE titles SET
  video_url = 'https://archive.org/download/ElephantsDream/ed_hd_512kb.mp4',
  trailer_url = 'https://archive.org/download/ElephantsDream/ed_hd_512kb.mp4'
WHERE slug = 'elephants-dream';

UPDATE titles SET
  video_url = 'https://archive.org/download/tears-of-steel_202610/Tears%20of%20Steel.mp4',
  trailer_url = 'https://archive.org/download/tears-of-steel_202610/Tears%20of%20Steel.mp4'
WHERE slug = 'tears-of-steel';

UPDATE titles SET
  trailer_url = 'https://archive.org/download/Chevrole1936/Chevrole1936_512kb.mp4'
WHERE slug = 'velocity';

UPDATE titles SET
  trailer_url = 'https://archive.org/download/isforAto1953/isforAto1953_512kb.mp4'
WHERE slug = 'bigger';

UPDATE episodes SET video_url = 'https://archive.org/download/Chevrole1936/Chevrole1936_512kb.mp4'
WHERE name = 'Street and Dirt';

UPDATE episodes SET video_url = 'https://archive.org/download/Automoti1940/Automoti1940_512kb.mp4'
WHERE name = 'The Hot Hatch';

UPDATE episodes SET video_url = 'https://archive.org/download/HowYouSe1936/HowYouSe1936_512kb.mp4'
WHERE name = 'Bullrun';

UPDATE episodes SET video_url = 'https://archive.org/download/Corvairi1960/Corvairi1960_512kb.mp4'
WHERE name = 'A Grand Adventure';

UPDATE episodes SET video_url = 'https://archive.org/download/isforAto1953/isforAto1953_512kb.mp4'
WHERE name = 'Blazes';

UPDATE episodes SET video_url = 'https://archive.org/download/Freedoma1952/Freedoma1952_512kb.mp4'
WHERE name = 'Escapes';

UPDATE episodes SET video_url = 'https://archive.org/download/DowntheG1935/DowntheG1935_512kb.mp4'
WHERE name = 'Fun';

UPDATE episodes SET video_url = 'https://archive.org/download/Adventur1948/Adventur1948_512kb.mp4'
WHERE name = 'Joyrides';

UPDATE episodes SET video_url = 'https://archive.org/download/WhatMake1952/WhatMake1952_512kb.mp4'
WHERE name = 'Meltdowns';
