/*
# Seed catalog with streamable titles and episodes

1. Plain-English explanation
- Inserts the initial video catalog: four openly-licensed short films (Blender Foundation open
  movies, CC-BY, free to stream and share) and two original series whose episodes use open
  shorts from the same public sample bucket. Artwork uses licensed stock photography.
- Idempotent: re-running does nothing thanks to ON CONFLICT (slug) DO NOTHING / DO UPDATE.
- Episodes are only inserted if the parent title exists and the episode name is not already
  present for that title.

2. Tables modified
- `titles`: 6 rows inserted (4 movies, 2 series).
- `episodes`: 9 rows inserted (4 for Velocity, 5 for Bigger).

3. Security
- No policy changes; catalog tables are already public-read.

4. Important notes
- Video files stream from commondatastorage.googleapis.com (Google's public sample bucket).
- Rows are keyed by slug so future migrations can reference them stably.
*/

INSERT INTO titles
  (slug, name, year, maturity, runtime, type, genres, tags, description, logline, cast_list, creator, poster_url, backdrop_url, video_url, trailer_url, match_score, featured, sort_order)
VALUES
  ('big-buck-bunny', 'Big Buck Bunny', 2008, 'TV-G', '9m 56s', 'movie',
   ARRAY['Animation','Comedy','Family'], ARRAY['wholesome','forest','revenge'],
   'A good-natured giant rabbit has his peaceful forest morning ruined by three cruel rodents. Pushed one time too many, the gentle bunny plans a hilarious and elaborate payback in this beloved open-source animated classic.',
   'Sweet revenge has never looked so fluffy.',
   ARRAY['Big Buck','Frank','Rinky','Gimera'], 'Sacha Goedegebure',
   'https://images.pexels.com/photos/33716911/pexels-photo-33716911.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/1878304/pexels-photo-1878304.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 97, true, 1),

  ('sintel', 'Sintel', 2010, 'TV-PG', '14m 48s', 'movie',
   ARRAY['Fantasy','Adventure','Drama'], ARRAY['epic','quest','dragon'],
   'A lone wanderer crosses a hostile world in search of the dragon she once raised from a wounded hatchling. Years of war and loss have changed them both, and their reunion will not be the one she dreamed of.',
   'She crossed the world for him. The world changed them both.',
   ARRAY['Sintel','Scales','Shaman'], 'Colin Levy',
   'https://images.pexels.com/photos/37730463/pexels-photo-37730463.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/34639397/pexels-photo-34639397.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', 98, false, 2),

  ('elephants-dream', 'Elephants Dream', 2006, 'TV-14', '10m 54s', 'movie',
   ARRAY['Sci-Fi','Surreal','Animation'], ARRAY['mind-bending','machine','dystopia'],
   'Two men navigate a strange mechanical world that may exist only in one of their minds. The first ever open movie: a surreal descent into a machine-city where nothing is quite what it seems.',
   'Reality is a matter of perspective. Literally.',
   ARRAY['Proog','Emo'], 'Bassam Kurdali',
   'https://images.pexels.com/photos/30262978/pexels-photo-30262978.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/8108654/pexels-photo-8108654.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', 88, false, 3),

  ('tears-of-steel', 'Tears of Steel', 2012, 'TV-14', '12m 14s', 'movie',
   ARRAY['Sci-Fi','Action','Drama'], ARRAY['robots','amsterdam','time travel'],
   'In a future Amsterdam overrun by machines, a group of scientists must send a man back to the moment his relationship fell apart — because the fate of the world depends on the memory of a broken heart.',
   'To save the future, he must relive his worst memory.',
   ARRAY['Thom','Ella','The Professor'], 'Ian Hubert',
   'https://images.pexels.com/photos/11636366/pexels-photo-11636366.png?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/12060425/pexels-photo-12060425.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', 93, false, 4),

  ('velocity', 'Velocity', 2024, 'TV-PG', '4 eps', 'series',
   ARRAY['Documentary','Cars','Sports'], ARRAY['adrenaline','racing','engines'],
   'From dusk-lit highways to professional circuits, Velocity puts you in the driver''s seat of the world''s most thrilling machines. A documentary series about speed, engineering obsession, and the people who live for both.',
   'Some people drive cars. These people live inside them.',
   ARRAY['Various drivers'], 'StreamVault Originals',
   'https://images.pexels.com/photos/25637489/pexels-photo-25637489.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/31032532/pexels-photo-31032532.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   NULL,
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', 91, false, 5),

  ('bigger', 'Bigger', 2023, 'TV-G', '5 eps', 'series',
   ARRAY['Anthology','Shorts','Experimental'], ARRAY['vibrant','visual','wordless'],
   'A wordless anthology of vivid short films — each episode a bigger burst of color, motion and wonder than the last. Made to be watched on the biggest screen you own.',
   'Five shorts. One rule: go bigger.',
   ARRAY['Various artists'], 'StreamVault Originals',
   'https://images.pexels.com/photos/34165094/pexels-photo-34165094.png?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/243908/pexels-photo-243908.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   NULL,
   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', 85, false, 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO episodes (title_id, season, episode_number, name, description, runtime, video_url, still_url)
SELECT t.id, e.season, e.episode_number, e.name, e.description, e.runtime, e.video_url, e.still_url
FROM (VALUES
  ('velocity', 1, 1, 'Street and Dirt', 'Two very different terrains, one very muddy Subaru. We find out what the Outback is really built for.', '1m', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', 'https://images.pexels.com/photos/11718010/pexels-photo-11718010.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('velocity', 1, 2, 'The Hot Hatch', 'A love letter to the Volkswagen GTI — the sensible car that secretly started a thousand track days.', '1m', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4', 'https://images.pexels.com/photos/36919630/pexels-photo-36919630.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('velocity', 1, 3, 'Bullrun', 'An all-out road rally across the country, where the checkpoints matter less than the cars getting there.', '1m', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4', 'https://images.pexels.com/photos/20196379/pexels-photo-20196379.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('velocity', 1, 4, 'A Grand Adventure', 'How much car can you actually get for a grand? Our hosts find out the hard way.', '1m', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4', 'https://images.pexels.com/photos/15397464/pexels-photo-15397464.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('bigger', 1, 1, 'Blazes', 'Everything is on fire — in the best possible way. An explosive study of heat and light.', '0m 15s', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 'https://images.pexels.com/photos/14146609/pexels-photo-14146609.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('bigger', 1, 2, 'Escapes', 'A breakneck dash through impossible spaces. Blink and it is over.', '0m 15s', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', 'https://images.pexels.com/photos/8640331/pexels-photo-8640331.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('bigger', 1, 3, 'Fun', 'Pure, concentrated joy — fifteen seconds of it.', '0m 15s', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', 'https://images.pexels.com/photos/10149272/pexels-photo-10149272.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('bigger', 1, 4, 'Joyrides', 'Buckle up: the joyride episode goes exactly where you think, but faster.', '0m 15s', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', 'https://images.pexels.com/photos/7577881/pexels-photo-7577881.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop'),
  ('bigger', 1, 5, 'Meltdowns', 'The finale. Everything falls apart, beautifully.', '0m 15s', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', 'https://images.pexels.com/photos/9709410/pexels-photo-9709410.jpeg?auto=compress&cs=tinysrgb&w=1000&h=560&fit=crop')
) AS e(slug, season, episode_number, name, description, runtime, video_url, still_url)
JOIN titles t ON t.slug = e.slug
WHERE NOT EXISTS (
  SELECT 1 FROM episodes ex WHERE ex.title_id = t.id AND ex.name = e.name
);
