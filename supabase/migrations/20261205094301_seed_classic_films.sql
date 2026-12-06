/*
# Add ten public-domain classic films to the catalog

1. Plain-English explanation
- Doubles the movie catalog with ten full-length, legally streamable classic films hosted on
  the Internet Archive (all public domain in the US): Night of the Living Dead (1968),
  Nosferatu (1922), The Cabinet of Dr. Caligari (1920), His Girl Friday (1940), The General
  (1926), Charade (1963), The Kid (1921), The Little Shop of Horrors (1960), Dementia 13
  (1963), and The Last Man on Earth (1964).
- Every video URL was resolved live against Archive's public item metadata (no guessed names)
  and points at the item's own MP4 derivative, so each title streams with its original sound.
- Artwork uses licensed Pexels photography matched to each film's mood.

2. Tables modified
- `titles`: 10 rows inserted, keyed by slug, ON CONFLICT DO NOTHING (idempotent).
- `episodes`: unchanged.

3. Security
- No policy changes; catalog remains public-read.

4. Important notes
- Featured flag set on two of the new films so the hero rotation picks them up.
- Sort orders 10-19 keep the new rows after the originals.
*/

INSERT INTO titles
  (slug, name, year, maturity, runtime, type, genres, tags, description, logline, cast_list, creator, poster_url, backdrop_url, video_url, trailer_url, match_score, featured, sort_order)
VALUES
  ('night-of-the-living-dead', 'Night of the Living Dead', 1968, 'R', '1h 36m', 'movie',
   ARRAY['Horror','Thriller','Cult'], ARRAY['zombies','black and white','edge of your seat'],
   'Seven strangers barricade themselves inside a rural farmhouse as the recently dead rise and besiege the living. George A. Romero''s landmarkIndependent film invented the modern zombie and never lets go.',
   'They''re coming to get you, Barbara.',
   ARRAY['Duane Jones','Judith O''Dea','Karl Hardman'], 'George A. Romero',
   'https://images.pexels.com/photos/11950372/pexels-photo-11950372.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/11019539/pexels-photo-11019539.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/Night.Of.The.Living.Dead_1080p/NightOfTheLivingDead_720p_512kb.mp4',
   'https://archive.org/download/Night.Of.The.Living.Dead_1080p/NightOfTheLivingDead_720p_512kb.mp4', 96, true, 10),

  ('nosferatu', 'Nosferatu', 1922, 'TV-14', '1h 34m', 'movie',
   ARRAY['Horror','Silent','Classic'], ARRAY['vampire','gothic','expressionist'],
   'An estate agent travels to the Carpathians to close a sale with a reclusive count — and brings the plague home with him. F. W. Murnau''s unauthorized retelling of Dracula remains the most haunting vampire film ever made.',
   'The first vampire. Still the scariest.',
   ARRAY['Max Schreck','Greta Schröder','Gustav von Wangenheim'], 'F. W. Murnau',
   'https://images.pexels.com/photos/41230908/pexels-photo-41230908.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/11950368/pexels-photo-11950368.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/nosferatu_202504/Nosferatu.mp4',
   'https://archive.org/download/nosferatu_202504/Nosferatu.mp4', 94, false, 11),

  ('cabinet-of-dr-caligari', 'The Cabinet of Dr. Caligari', 1920, 'TV-14', '1h 17m', 'movie',
   ARRAY['Horror','Mystery','Silent'], ARRAY['mind-bending','twist ending','expressionist'],
   'A carnival hypnotist and his sleepwalking assistant arrive in a sleepy town — and murders begin. The film that invented the horror movie, with painted shadows and tilted sets you will never forget.',
   'You must become Caligari!',
   ARRAY['Werner Krauss','Conrad Veidt','Lil Dagover'], 'Robert Wiene',
   'https://images.pexels.com/photos/41230907/pexels-photo-41230907.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/30675578/pexels-photo-30675578.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/the-cabinet-of-dr.-caligari-1920-1080p/The%20Cabinet%20of%20Dr%20Caligari%20%281920%29%20720p.mp4',
   'https://archive.org/download/the-cabinet-of-dr.-caligari-1920-1080p/The%20Cabinet%20of%20Dr%20Caligari%20%281920%29%20720p.mp4', 92, false, 12),

  ('his-girl-friday', 'His Girl Friday', 1940, 'TV-PG', '1h 32m', 'movie',
   ARRAY['Comedy','Romance','Classic'], ARRAY['screwball','fast talking','newsroom'],
   'A newspaper editor will do anything — lie, cheat, delay a hanging — to keep his ex-wife and star reporter from remarrying and quitting the paper. The fastest dialogue ever committed to film.',
   'She''s his best reporter. And his ex-wife.',
   ARRAY['Cary Grant','Rosalind Russell','Ralph Bellamy'], 'Howard Hawks',
   'https://images.pexels.com/photos/36745391/pexels-photo-36745391.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/1118873/pexels-photo-1118873.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/his_girl_friday_202110/his_girl_friday.mp4',
   'https://archive.org/download/his_girl_friday_202110/his_girl_friday.mp4', 90, false, 13),

  ('the-general', 'The General', 1926, 'TV-G', '1h 19m', 'movie',
   ARRAY['Action','Comedy','Silent'], ARRAY['train','stunts','daring'],
   'A Confederate railway engineer, rejected by the army, chases his stolen locomotive — and his sweetheart — straight through enemy lines. Buster Keaton''s masterpiece of death-defying live stunts.',
   'The greatest stunt movie ever made, one take at a time.',
   ARRAY['Buster Keaton','Marion Mack'], 'Buster Keaton',
   'https://images.pexels.com/photos/12365649/pexels-photo-12365649.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/41236448/pexels-photo-41236448.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/TheGeneralBusterKeaton1926/TheGeneral2.mp4',
   'https://archive.org/download/TheGeneralBusterKeaton1926/TheGeneral2.mp4', 93, false, 14),

  ('charade', 'Charade', 1963, 'TV-PG', '1h 53m', 'movie',
   ARRAY['Thriller','Romance','Comedy'], ARRAY['paris','whodunit','charming'],
   'A widow in Paris learns her late husband stole a fortune — and every man who approaches her wants it, including the one she''s falling for. Cary Grant and Audrey Hepburn spark in Hitchcock''s funniest caper.',
   'Everyone she meets is a liar. One of them loves her.',
   ARRAY['Cary Grant','Audrey Hepburn','Walter Matthau'], 'Stanley Donen',
   'https://images.pexels.com/photos/39838823/pexels-photo-39838823.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/3845506/pexels-photo-3845506.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/charade_202604/Charade.mp4',
   'https://archive.org/download/charade_202604/Charade.mp4', 95, true, 15),

  ('the-kid', 'The Kid', 1921, 'TV-G', '1h 8m', 'movie',
   ARRAY['Drama','Comedy','Silent'], ARRAY['heartwarming','father and son','tearjerker'],
   'A tramp raises an abandoned child as his own — until the authorities come to take him away. Chaplin''s first feature bends comedy into pure heartbreak and back again.',
   'Six reels of joy. Then the last one wrecks you.',
   ARRAY['Charlie Chaplin','Jackie Coogan'], 'Charlie Chaplin',
   'https://images.pexels.com/photos/35611878/pexels-photo-35611878.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/18261765/pexels-photo-18261765.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/the-kid-1921_202609/The%20Kid%201921.mp4',
   'https://archive.org/download/the-kid-1921_202609/The%20Kid%201921.mp4', 91, false, 16),

  ('little-shop-of-horrors', 'The Little Shop of Horrors', 1960, 'TV-14', '1h 13m', 'movie',
   ARRAY['Horror','Comedy','Cult'], ARRAY['plants','black comedy','b-movie'],
   'A downtrodden flower shop clerk breeds a talking plant with an appetite for human flesh — and business has never been better. Roger Corman shot this cult classic in two days flat.',
   'Feed me!',
   ARRAY['Jonathan Haze','Jackie Joseph','Mel Welles'], 'Roger Corman',
   'https://images.pexels.com/photos/17326174/pexels-photo-17326174.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/18483758/pexels-photo-18483758.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/the-little-shop-of-horrors/The%20Little%20Shop%20Of%20Horrors.mp4',
   'https://archive.org/download/the-little-shop-of-horrors/The%20Little%20Shop%20Of%20Horrors.mp4', 86, false, 17),

  ('dementia-13', 'Dementia 13', 1963, 'TV-14', '1h 15m', 'movie',
   ARRAY['Horror','Thriller','Mystery'], ARRAY['castle','family secret','slasher'],
   'A scheming widow covers up her husband''s death at an Irish family estate — where an axe murderer is picking off the heirs one by one. Francis Ford Coppola''s first solo directing feature.',
   'The Haloran family buries its secrets. Someone digs them up.',
   ARRAY['William Campbell','Luana Anders','Patrick Magee'], 'Francis Ford Coppola',
   'https://images.pexels.com/photos/19016654/pexels-photo-19016654.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/1110660/pexels-photo-1110660.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/dom-10434-1-final-movie-dementia-13/dom-10434-1-final-movie-dementia-13.mp4',
   'https://archive.org/download/dom-10434-1-final-movie-dementia-13/dom-10434-1-final-movie-dementia-13.mp4', 84, false, 18),

  ('the-last-man-on-earth', 'The Last Man on Earth', 1964, 'TV-14', '1h 26m', 'movie',
   ARRAY['Sci-Fi','Horror','Drama'], ARRAY['post-apocalyptic','vampires','survival'],
   'After a plague turns humanity into nocturnal creatures, a scientist boards up his house each night — and hunts the infected by day. The original apocalypse-that-inspired-them-all.',
   'Alone isn''t the problem. They are.',
   ARRAY['Vincent Price','Franca Bettoia'], 'Ubaldo Ragona',
   'https://images.pexels.com/photos/16566110/pexels-photo-16566110.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
   'https://images.pexels.com/photos/37306360/pexels-photo-37306360.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
   'https://archive.org/download/the-last-man-on-earth-1964./The%20Last%20Man%20on%20Earth%201964..mp4',
   'https://archive.org/download/the-last-man-on-earth-1964./The%20Last%20Man%20on%20Earth%201964..mp4', 89, false, 19)
ON CONFLICT (slug) DO NOTHING;
