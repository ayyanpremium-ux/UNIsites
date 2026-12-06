/*
# Swap remaining heavy videos for their lightest versions

1. Plain-English explanation
- Finishes the speed pass: every remaining movie over 250 MB now points at the lightest
  streamable copy of the same film found on the Internet Archive. New sizes (each URL verified
  HTTP 206 before applying):
  - The Kid: 716 MB -> 15 MB (ed_biby transfer)
  - His Girl Friday: 427 MB -> 73 MB
  - Night of the Living Dead: 318 MB -> 188 MB
  - Dementia 13: 534 MB -> 236 MB
  - The Last Man on Earth: 501 MB -> 391 MB
  - Charade: 628 MB -> 405 MB
  - The Cabinet of Dr. Caligari: 723 MB -> 427 MB
- The General (279 MB) was the lightest copy found and is unchanged. All animated films and
  series episodes (26-72 MB) are already the lightest available and unchanged.

2. Tables modified
- `titles`: video_url and trailer_url for 7 films.

3. Security
- No policy changes.

4. Important notes
- The Kid's new source is a different transfer (ed_biby); runtime and content are the same.
- After this migration the heaviest title in the catalog is Caligari at 427 MB.
*/

UPDATE titles SET
  video_url = 'https://archive.org/download/the-kid-1921-ed-biby/THE%20KID%201921%20ed_biby.mp4',
  trailer_url = 'https://archive.org/download/the-kid-1921-ed-biby/THE%20KID%201921%20ed_biby.mp4'
WHERE slug = 'the-kid';

UPDATE titles SET
  video_url = 'https://archive.org/download/his-girl-friday_202507/his-girl-friday.mp4',
  trailer_url = 'https://archive.org/download/his-girl-friday_202507/his-girl-friday.mp4'
WHERE slug = 'his-girl-friday';

UPDATE titles SET
  video_url = 'https://archive.org/download/night-of-the-living-dead-1968-hd-full-length-movie-directed-by-george-a.-romero/Night%20Of%20The%20Living%20Dead%20%281968%29%20HD%20Full%20Length%20Movie%20-%20Directed%20by%20George%20A.%20Romero.mp4',
  trailer_url = 'https://archive.org/download/night-of-the-living-dead-1968-hd-full-length-movie-directed-by-george-a.-romero/Night%20Of%20The%20Living%20Dead%20%281968%29%20HD%20Full%20Length%20Movie%20-%20Directed%20by%20George%20A.%20Romero.mp4'
WHERE slug = 'night-of-the-living-dead';

UPDATE titles SET
  video_url = 'https://archive.org/download/dementia-13-1963-horror-full-movie-francis-ford-coppola.ia/Dementia_13_%281963%29___Horror___Full_Movie___Francis_Ford_Coppola.ia.mp4',
  trailer_url = 'https://archive.org/download/dementia-13-1963-horror-full-movie-francis-ford-coppola.ia/Dementia_13_%281963%29___Horror___Full_Movie___Francis_Ford_Coppola.ia.mp4'
WHERE slug = 'dementia-13';

UPDATE titles SET
  video_url = 'https://archive.org/download/midnight-chillers-last-man-on-earth/Midnight%20Chillers%20-%20Last%20Man%20on%20Earth.mp4',
  trailer_url = 'https://archive.org/download/midnight-chillers-last-man-on-earth/Midnight%20Chillers%20-%20Last%20Man%20on%20Earth.mp4'
WHERE slug = 'the-last-man-on-earth';

UPDATE titles SET
  video_url = 'https://archive.org/download/charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie/Charade_READY.mp4',
  trailer_url = 'https://archive.org/download/charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie/Charade_READY.mp4'
WHERE slug = 'charade';

UPDATE titles SET
  video_url = 'https://archive.org/download/TheCabinetOfDoctorCaligari/Cabinet44.mp4',
  trailer_url = 'https://archive.org/download/TheCabinetOfDoctorCaligari/Cabinet44.mp4'
WHERE slug = 'cabinet-of-dr-caligari';
