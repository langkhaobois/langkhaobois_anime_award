-- สร้างจาก scripts/build-data.mjs อย่าแก้ไฟล์นี้ด้วยมือ
-- รันหลัง schema.sql ได้ซ้ำหลายครั้ง (จะอัปเดตรายชื่อให้ตรงกับ poll.json)
begin;
insert into public.polls (id, title) values ('langkhao-2026', 'หลังเขาท้ายปี — Anime Awards 2026')
  on conflict (id) do update set title = excluded.title;
delete from public.poll_categories where poll_id = 'langkhao-2026';
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'action-or-adventure', 'Action or Adventure', 2, 0);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'action-or-adventure', 'black-clover-2nd-season', 'Black Clover 2nd Season', 0),
  ('langkhao-2026', 'action-or-adventure', 'bleach-sennen-kessen-hen-kashin-tan', 'Bleach: Sennen Kessen-hen - Kashin-tan', 1),
  ('langkhao-2026', 'action-or-adventure', 'cyberpunk-edgerunners-2', 'Cyberpunk: Edgerunners 2', 2),
  ('langkhao-2026', 'action-or-adventure', 'dorohedoro-season-2', 'Dorohedoro Season 2', 3),
  ('langkhao-2026', 'action-or-adventure', 'dr-stone-science-future-part-3', 'Dr. Stone: Science Future Part 3', 4),
  ('langkhao-2026', 'action-or-adventure', 'dragon-ball-super-beerus', 'Dragon Ball Super: Beerus', 5),
  ('langkhao-2026', 'action-or-adventure', 'enen-no-shouboutai-san-no-shou-part-2', 'Enen no Shouboutai: San no Shou Part 2', 6),
  ('langkhao-2026', 'action-or-adventure', 'fate-strange-fake', 'Fate/strange Fake', 7),
  ('langkhao-2026', 'action-or-adventure', 'golden-kamuy-saishuushou', 'Golden Kamuy: Saishuushou', 8),
  ('langkhao-2026', 'action-or-adventure', 'jigokuraku-2nd-season', 'Jigokuraku 2nd Season', 9),
  ('langkhao-2026', 'action-or-adventure', 'jojo-no-kimyou-na-bouken-steel-ball-run', 'JoJo no Kimyou na Bouken: Steel Ball Run', 10),
  ('langkhao-2026', 'action-or-adventure', 'jujutsu-kaisen-shimetsu-kaiyuu', 'Jujutsu Kaisen: Shimetsu Kaiyuu', 11),
  ('langkhao-2026', 'action-or-adventure', 'kill-ao', 'Kill AO', 12),
  ('langkhao-2026', 'action-or-adventure', 'mahou-shoujo-lyrical-nanoha-exceeds-gun-blaze-vengeance', 'Mahou Shoujo Lyrical Nanoha EXCEEDS: Gun Blaze Vengeance', 13),
  ('langkhao-2026', 'action-or-adventure', 'mushoku-tensei-iii-isekai-ittara-honki-dasu', 'Mushoku Tensei III: Isekai Ittara Honki Dasu', 14),
  ('langkhao-2026', 'action-or-adventure', 'tsue-to-tsurugi-no-wistoria-season-2', 'Tsue to Tsurugi no Wistoria Season 2', 15),
  ('langkhao-2026', 'action-or-adventure', 'vigilante-boku-no-hero-academia-illegals-2nd-season', 'Vigilante: Boku no Hero Academia Illegals 2nd Season', 16),
  ('langkhao-2026', 'action-or-adventure', 'yomi-no-tsugai', 'Yomi no Tsugai', 17),
  ('langkhao-2026', 'action-or-adventure', 'youjo-senki-ii', 'Youjo Senki II', 18),
  ('langkhao-2026', 'action-or-adventure', 'yuusha-kei-ni-shosu-choubatsu-yuusha-9004-tai-keimu-kiroku', 'Yuusha-kei ni Shosu: Choubatsu Yuusha 9004-tai Keimu Kiroku', 19);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'comedy', 'Comedy', 2, 1);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'comedy', 'choujun-choujou-senpai', 'Choujun! Choujou-senpai', 0),
  ('langkhao-2026', 'comedy', 'class-de-2-banme-ni-kawaii-onnanoko-to-tomodachi-ni-natta', 'Class de 2-banme ni Kawaii Onnanoko to Tomodachi ni Natta', 1),
  ('langkhao-2026', 'comedy', 'fx-senshi-kurumi-chan', 'FX Senshi Kurumi-chan', 2),
  ('langkhao-2026', 'comedy', 'ganbare-nakamura-kun', 'Ganbare! Nakamura-kun!!', 3),
  ('langkhao-2026', 'comedy', 'grand-blue-season-3', 'Grand Blue Season 3', 4),
  ('langkhao-2026', 'comedy', 'kamiina-botan-yoeru-sugata-wa-yuri-no-hana', 'Kamiina Botan, Yoeru Sugata wa Yuri no Hana', 5),
  ('langkhao-2026', 'comedy', 'kimi-no-koto-ga-daidaidaidaidaisuki-na-100-nin-no-kanojo-3rd', 'Kimi no Koto ga Daidaidaidaidaisuki na 100-nin no Kanojo 3rd Season', 6),
  ('langkhao-2026', 'comedy', 'kill-ao', 'Kill AO', 7),
  ('langkhao-2026', 'comedy', 'kore-kaite-shine', 'Kore Kaite Shine', 8),
  ('langkhao-2026', 'comedy', 'marriagetoxin', 'Marriagetoxin', 9),
  ('langkhao-2026', 'comedy', 'niwatori-fighter', 'Niwatori Fighter', 10),
  ('langkhao-2026', 'comedy', 'seihantai-na-kimi-to-boku', 'Seihantai na Kimi to Boku', 11),
  ('langkhao-2026', 'comedy', 'seitokai-ni-mo-ana-wa-aru', 'Seitokai ni mo Ana wa Aru!', 12),
  ('langkhao-2026', 'comedy', 'super-no-ura-de-yani-suu-futari', 'Super no Ura de Yani Suu Futari', 13),
  ('langkhao-2026', 'comedy', 'tai-ari-deshita-ojousama-wa-kakutou-game-nante-shinai', 'Tai-Ari deshita.: Ojousama wa Kakutou Game Nante Shinai', 14),
  ('langkhao-2026', 'comedy', 'toujima-tanzaburou-wa-kamen-rider-ni-naritai', 'Toujima Tanzaburou wa Kamen Rider ni Naritai', 15),
  ('langkhao-2026', 'comedy', 'tsuihou-sareta-cheat-fuyo-majutsushi-wa-kimama-na-second', 'Tsuihou sareta Cheat Fuyo Majutsushi wa Kimama na Second Life wo Ouka suru. Ore wa Buki dake ja Naku, Arayuru Mono ni "Kyouka Point" wo Fuyo Dekiru shi, Ore no Ishi de Itsudemo Kouka wo Kaijo Dekiru kedo, Nokotta Hitotachi Daijoubu?', 16),
  ('langkhao-2026', 'comedy', 'yani-neko', 'Yani Neko', 17);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'drama', 'Drama', 2, 2);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'drama', 'aishiteru-game-wo-owarasetai', 'Aishiteru Game wo Owarasetai', 0),
  ('langkhao-2026', 'drama', 'ao-ashi-season-2', 'Ao Ashi Season 2', 1),
  ('langkhao-2026', 'drama', 'ao-no-hako-season-2', 'Ao no Hako Season 2', 2),
  ('langkhao-2026', 'drama', 'bang-dream-yume-mita', 'BanG Dream! Yume∞Mita', 3),
  ('langkhao-2026', 'drama', 'fool-night', 'Fool Night', 4),
  ('langkhao-2026', 'drama', 'futsutsuka-na-akujo-de-wa-gozaimasu-ga', 'Futsutsuka na Akujo de wa Gozaimasu ga', 5),
  ('langkhao-2026', 'drama', 'ikoku-nikki', 'Ikoku Nikki', 6),
  ('langkhao-2026', 'drama', 'kimi-ga-shinu-made-koi-wo-shitai', 'Kimi ga Shinu made Koi wo Shitai', 7),
  ('langkhao-2026', 'drama', 'koori-no-jouheki', 'Koori no Jouheki', 8),
  ('langkhao-2026', 'drama', 'kore-kaite-shine', 'Kore Kaite Shine', 9),
  ('langkhao-2026', 'drama', 'nippon-sangoku', 'Nippon Sangoku', 10),
  ('langkhao-2026', 'drama', 'oshi-no-ko-3rd-season', '[Oshi no Ko] 3rd Season', 11),
  ('langkhao-2026', 'drama', 're-zero-kara-hajimeru-isekai-seikatsu-4th-season', 'Re:Zero kara Hajimeru Isekai Seikatsu 4th Season', 12),
  ('langkhao-2026', 'drama', 'sayonara-lara', 'Sayonara Lara', 13),
  ('langkhao-2026', 'drama', 'sousou-no-frieren-2nd-season', 'Sousou no Frieren 2nd Season', 14),
  ('langkhao-2026', 'drama', 'tenmaku-no-jaadugar', 'Tenmaku no Jaadugar', 15),
  ('langkhao-2026', 'drama', 'toumei-na-yoru-ni-kakeru-kimi-to', 'Toumei na Yoru ni Kakeru Kimi to', 16),
  ('langkhao-2026', 'drama', 'uruwashi-no-yoi-no-tsuki', 'Uruwashi no Yoi no Tsuki', 17),
  ('langkhao-2026', 'drama', 'youkoso-jitsuryoku-shijou-shugi-no-kyoushitsu-e-4th-season', 'Youkoso Jitsuryoku Shijou Shugi no Kyoushitsu e 4th Season', 18);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'fantasy', 'Fantasy', 2, 3);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'fantasy', 'black-clover-2nd-season', 'Black Clover 2nd Season', 0),
  ('langkhao-2026', 'fantasy', 'dorohedoro-season-2', 'Dorohedoro Season 2', 1),
  ('langkhao-2026', 'fantasy', 'fate-strange-fake', 'Fate/strange Fake', 2),
  ('langkhao-2026', 'fantasy', 'futsutsuka-na-akujo-de-wa-gozaimasu-ga', 'Futsutsuka na Akujo de wa Gozaimasu ga', 3),
  ('langkhao-2026', 'fantasy', 'himesama-goumon-no-jikan-desu-2nd-season', 'Himesama "Goumon" no Jikan desu 2nd Season', 4),
  ('langkhao-2026', 'fantasy', 'kimi-ga-shinu-made-koi-wo-shitai', 'Kimi ga Shinu made Koi wo Shitai', 5),
  ('langkhao-2026', 'fantasy', 'mahou-shoujo-lyrical-nanoha-exceeds-gun-blaze-vengeance', 'Mahou Shoujo Lyrical Nanoha EXCEEDS: Gun Blaze Vengeance', 6),
  ('langkhao-2026', 'fantasy', 'mairimashita-iruma-kun-4th-season', 'Mairimashita! Iruma-kun 4th Season', 7),
  ('langkhao-2026', 'fantasy', 'mushoku-tensei-iii-isekai-ittara-honki-dasu', 'Mushoku Tensei III: Isekai Ittara Honki Dasu', 8),
  ('langkhao-2026', 'fantasy', 're-zero-kara-hajimeru-isekai-seikatsu-4th-season', 'Re:Zero kara Hajimeru Isekai Seikatsu 4th Season', 9),
  ('langkhao-2026', 'fantasy', 'sayonara-lara', 'Sayonara Lara', 10),
  ('langkhao-2026', 'fantasy', 'sousou-no-frieren-2nd-season', 'Sousou no Frieren 2nd Season', 11),
  ('langkhao-2026', 'fantasy', 'tensei-shitara-slime-datta-ken-4th-season', 'Tensei Shitara Slime Datta Ken 4th Season', 12),
  ('langkhao-2026', 'fantasy', 'tongari-boushi-no-atelier', 'Tongari Boushi no Atelier', 13),
  ('langkhao-2026', 'fantasy', 'tsue-to-tsurugi-no-wistoria-season-2', 'Tsue to Tsurugi no Wistoria Season 2', 14),
  ('langkhao-2026', 'fantasy', 'tsuihou-sareta-cheat-fuyo-majutsushi-wa-kimama-na-second', 'Tsuihou sareta Cheat Fuyo Majutsushi wa Kimama na Second Life wo Ouka suru. Ore wa Buki dake ja Naku, Arayuru Mono ni "Kyouka Point" wo Fuyo Dekiru shi, Ore no Ishi de Itsudemo Kouka wo Kaijo Dekiru kedo, Nokotta Hitotachi Daijoubu?', 15),
  ('langkhao-2026', 'fantasy', 'yomi-no-tsugai', 'Yomi no Tsugai', 16),
  ('langkhao-2026', 'fantasy', 'youjo-senki-ii', 'Youjo Senki II', 17),
  ('langkhao-2026', 'fantasy', 'yuusha-kei-ni-shosu-choubatsu-yuusha-9004-tai-keimu-kiroku', 'Yuusha-kei ni Shosu: Choubatsu Yuusha 9004-tai Keimu Kiroku', 18);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'music', 'Music', 2, 4);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'music', 'bang-dream-yume-mita', 'BanG Dream! Yume∞Mita', 0),
  ('langkhao-2026', 'music', 'ghost-concert-missing-songs', 'Ghost Concert: Missing Songs', 1),
  ('langkhao-2026', 'music', 'mayonaka-heart-tune', 'Mayonaka Heart Tune', 2),
  ('langkhao-2026', 'music', 'onegai-aipri', 'Onegai AiPri', 3),
  ('langkhao-2026', 'music', 'tamon-kun-ima-docchi', 'Tamon-kun Ima Docchi!?', 4),
  ('langkhao-2026', 'music', 'the-world-is-dancing', 'The World Is Dancing', 5);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'mystery-or-psychological', 'Mystery or Psychological', 2, 5);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'mystery-or-psychological', 'darwin-jihen', 'Darwin Jihen', 0),
  ('langkhao-2026', 'mystery-or-psychological', 'fool-night', 'Fool Night', 1),
  ('langkhao-2026', 'mystery-or-psychological', 'futsutsuka-na-akujo-de-wa-gozaimasu-ga', 'Futsutsuka na Akujo de wa Gozaimasu ga', 2),
  ('langkhao-2026', 'mystery-or-psychological', 'fx-senshi-kurumi-chan', 'FX Senshi Kurumi-chan', 3),
  ('langkhao-2026', 'mystery-or-psychological', 'kusuriya-no-hitorigoto-3rd-season', 'Kusuriya no Hitorigoto 3rd Season', 4),
  ('langkhao-2026', 'mystery-or-psychological', 'liar-game', 'Liar Game', 5),
  ('langkhao-2026', 'mystery-or-psychological', 'mahou-shoujo-ikusei-keikaku-restart', 'Mahou Shoujo Ikusei Keikaku: Restart', 6),
  ('langkhao-2026', 'mystery-or-psychological', 'meitantei-precure', 'Meitantei Precure!', 7),
  ('langkhao-2026', 'mystery-or-psychological', 'oshi-no-ko-3rd-season', '[Oshi no Ko] 3rd Season', 8),
  ('langkhao-2026', 'mystery-or-psychological', 're-zero-kara-hajimeru-isekai-seikatsu-4th-season', 'Re:Zero kara Hajimeru Isekai Seikatsu 4th Season', 9),
  ('langkhao-2026', 'mystery-or-psychological', 'shibou-yuugi-de-meshi-wo-kuu', 'Shibou Yuugi de Meshi wo Kuu.', 10),
  ('langkhao-2026', 'mystery-or-psychological', 'youkoso-jitsuryoku-shijou-shugi-no-kyoushitsu-e-4th-season', 'Youkoso Jitsuryoku Shijou Shugi no Kyoushitsu e 4th Season', 11);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'romance', 'Romance', 2, 6);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'romance', 'aishiteru-game-wo-owarasetai', 'Aishiteru Game wo Owarasetai', 0),
  ('langkhao-2026', 'romance', 'ao-no-hako-season-2', 'Ao no Hako Season 2', 1),
  ('langkhao-2026', 'romance', 'choujun-choujou-senpai', 'Choujun! Choujou-senpai', 2),
  ('langkhao-2026', 'romance', 'class-de-2-banme-ni-kawaii-onnanoko-to-tomodachi-ni-natta', 'Class de 2-banme ni Kawaii Onnanoko to Tomodachi ni Natta', 3),
  ('langkhao-2026', 'romance', 'ganbare-nakamura-kun', 'Ganbare! Nakamura-kun!!', 4),
  ('langkhao-2026', 'romance', 'kimi-ga-shinu-made-koi-wo-shitai', 'Kimi ga Shinu made Koi wo Shitai', 5),
  ('langkhao-2026', 'romance', 'kimi-no-koto-ga-daidaidaidaidaisuki-na-100-nin-no-kanojo-3rd', 'Kimi no Koto ga Daidaidaidaidaisuki na 100-nin no Kanojo 3rd Season', 6),
  ('langkhao-2026', 'romance', 'koori-no-jouheki', 'Koori no Jouheki', 7),
  ('langkhao-2026', 'romance', 'marriagetoxin', 'Marriagetoxin', 8),
  ('langkhao-2026', 'romance', 'otome-kaijuu-carameliser', 'Otome Kaijuu Caraméliser', 9),
  ('langkhao-2026', 'romance', 'sayonara-lara', 'Sayonara Lara', 10),
  ('langkhao-2026', 'romance', 'seihantai-na-kimi-to-boku', 'Seihantai na Kimi to Boku', 11),
  ('langkhao-2026', 'romance', 'super-no-ura-de-yani-suu-futari', 'Super no Ura de Yani Suu Futari', 12),
  ('langkhao-2026', 'romance', 'toumei-na-yoru-ni-kakeru-kimi-to', 'Toumei na Yoru ni Kakeru Kimi to', 13),
  ('langkhao-2026', 'romance', 'uruwashi-no-yoi-no-tsuki', 'Uruwashi no Yoi no Tsuki', 14);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'sci-fi-or-mecha', 'Sci-Fi or Mecha', 2, 7);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'sci-fi-or-mecha', 'cyberpunk-edgerunners-2', 'Cyberpunk: Edgerunners 2', 0),
  ('langkhao-2026', 'sci-fi-or-mecha', 'dr-stone-science-future-part-3', 'Dr. Stone: Science Future Part 3', 1),
  ('langkhao-2026', 'sci-fi-or-mecha', 'fool-night', 'Fool Night', 2),
  ('langkhao-2026', 'sci-fi-or-mecha', 'juuou-mujin-dandivine', 'Juuou Mujin Dandivine', 3),
  ('langkhao-2026', 'sci-fi-or-mecha', 'koukaku-kidoutai-the-ghost-in-the-shell', 'Koukaku Kidoutai: The Ghost in the Shell', 4),
  ('langkhao-2026', 'sci-fi-or-mecha', 'mahou-shoujo-lyrical-nanoha-exceeds-gun-blaze-vengeance', 'Mahou Shoujo Lyrical Nanoha EXCEEDS: Gun Blaze Vengeance', 5),
  ('langkhao-2026', 'sci-fi-or-mecha', 'mebius-dust', 'Mebius Dust', 6),
  ('langkhao-2026', 'sci-fi-or-mecha', 'mezametara-saikyou-soubi-to-uchuusen-mochi-datta-node', 'Mezametara Saikyou Soubi to Uchuusen Mochi Datta node, Ikkodate Mezashite Youhei to shite Jiyuu ni Ikitai', 7),
  ('langkhao-2026', 'sci-fi-or-mecha', 'nippon-sangoku', 'Nippon Sangoku', 8),
  ('langkhao-2026', 'sci-fi-or-mecha', 'snowball-earth', 'Snowball Earth', 9),
  ('langkhao-2026', 'sci-fi-or-mecha', 'trigun-stargaze', 'Trigun Stargaze', 10);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'slice-of-life', 'Slice of Life', 2, 8);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'slice-of-life', 'class-de-2-banme-ni-kawaii-onnanoko-to-tomodachi-ni-natta', 'Class de 2-banme ni Kawaii Onnanoko to Tomodachi ni Natta', 0),
  ('langkhao-2026', 'slice-of-life', 'ganbare-nakamura-kun', 'Ganbare! Nakamura-kun!!', 1),
  ('langkhao-2026', 'slice-of-life', 'grand-blue-season-3', 'Grand Blue Season 3', 2),
  ('langkhao-2026', 'slice-of-life', 'ikoku-nikki', 'Ikoku Nikki', 3),
  ('langkhao-2026', 'slice-of-life', 'kamiina-botan-yoeru-sugata-wa-yuri-no-hana', 'Kamiina Botan, Yoeru Sugata wa Yuri no Hana', 4),
  ('langkhao-2026', 'slice-of-life', 'kirei-ni-shite-moraemasu-ka', 'Kirei ni Shite Moraemasu ka.', 5),
  ('langkhao-2026', 'slice-of-life', 'koori-no-jouheki', 'Koori no Jouheki', 6),
  ('langkhao-2026', 'slice-of-life', 'kore-kaite-shine', 'Kore Kaite Shine', 7),
  ('langkhao-2026', 'slice-of-life', 'seihantai-na-kimi-to-boku', 'Seihantai na Kimi to Boku', 8),
  ('langkhao-2026', 'slice-of-life', 'super-no-ura-de-yani-suu-futari', 'Super no Ura de Yani Suu Futari', 9),
  ('langkhao-2026', 'slice-of-life', 'yani-neko', 'Yani Neko', 10);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'sports', 'Sports', 2, 9);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'sports', 'ao-ashi-season-2', 'Ao Ashi Season 2', 0),
  ('langkhao-2026', 'sports', 'ao-no-hako-season-2', 'Ao no Hako Season 2', 1),
  ('langkhao-2026', 'sports', 'baki-dou', 'Baki-dou', 2),
  ('langkhao-2026', 'sports', 'diamond-no-ace-act-ii', 'Diamond no Ace: Act II', 3),
  ('langkhao-2026', 'sports', 'honoo-no-toukyuujo-dodge-danko', 'Honoo no Toukyuujo: Dodge Danko', 4),
  ('langkhao-2026', 'sports', 'jojo-no-kimyou-na-bouken-steel-ball-run', 'JoJo no Kimyou na Bouken: Steel Ball Run', 5),
  ('langkhao-2026', 'sports', 'medalist-2nd-season', 'Medalist 2nd Season', 6),
  ('langkhao-2026', 'sports', 'mf-ghost-3rd-season', 'MF Ghost 3rd Season', 7),
  ('langkhao-2026', 'sports', 'shin-tennis-no-ouji-sama-u-17-world-cup', 'Shin Tennis no Ouji-sama: U-17 World Cup', 8),
  ('langkhao-2026', 'sports', 'tai-ari-deshita-ojousama-wa-kakutou-game-nante-shinai', 'Tai-Ari deshita.: Ojousama wa Kakutou Game Nante Shinai', 9);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'supernatural', 'Supernatural', 2, 10);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'supernatural', 'black-torch', 'Black Torch', 0),
  ('langkhao-2026', 'supernatural', 'bleach-sennen-kessen-hen-kashin-tan', 'Bleach: Sennen Kessen-hen - Kashin-tan', 1),
  ('langkhao-2026', 'supernatural', 'enen-no-shouboutai-san-no-shou-part-2', 'Enen no Shouboutai: San no Shou Part 2', 2),
  ('langkhao-2026', 'supernatural', 'jigokuraku-2nd-season', 'Jigokuraku 2nd Season', 3),
  ('langkhao-2026', 'supernatural', 'jujutsu-kaisen-shimetsu-kaiyuu', 'Jujutsu Kaisen: Shimetsu Kaiyuu', 4),
  ('langkhao-2026', 'supernatural', 'mahou-shoujo-ikusei-keikaku-restart', 'Mahou Shoujo Ikusei Keikaku: Restart', 5),
  ('langkhao-2026', 'supernatural', 'meitantei-precure', 'Meitantei Precure!', 6),
  ('langkhao-2026', 'supernatural', 'oshi-no-ko-3rd-season', '[Oshi no Ko] 3rd Season', 7),
  ('langkhao-2026', 'supernatural', 'otome-kaijuu-carameliser', 'Otome Kaijuu Caraméliser', 8),
  ('langkhao-2026', 'supernatural', 'vigilante-boku-no-hero-academia-illegals-2nd-season', 'Vigilante: Boku no Hero Academia Illegals 2nd Season', 9),
  ('langkhao-2026', 'supernatural', 'yomi-no-tsugai', 'Yomi no Tsugai', 10);
insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values ('langkhao-2026', 'movie', 'Movie', 2, 11);
insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values
  ('langkhao-2026', 'movie', 'chou-kaguya-hime', 'Chou Kaguya-hime!', 0),
  ('langkhao-2026', 'movie', 'doko-yori-mo-tooi-basho-ni-iru-kimi-e', 'Doko yori mo Tooi Basho ni Iru Kimi e', 1),
  ('langkhao-2026', 'movie', 'eiga-chiikawa-ningyo-no-shima-no-himitsu', 'Eiga Chiikawa: Ningyo no Shima no Himitsu', 2),
  ('langkhao-2026', 'movie', 'eiga-crayon-shin-chan-kaiki-watashi-no-youkai-natsuyasumi', 'Eiga Crayon Shin-chan: Kaiki! Watashi no Youkai Natsuyasumi', 3),
  ('langkhao-2026', 'movie', 'eiga-doraemon-shin-nobita-no-kaitei-kiganjou', 'Eiga Doraemon: Shin Nobita no Kaitei Kiganjou', 4),
  ('langkhao-2026', 'movie', 'eiga-meitantei-precure', 'Eiga Meitantei Precure!', 5),
  ('langkhao-2026', 'movie', 'gekijouban-mahou-shoujo-madoka-magica-walpurgis-no-kaiten', 'Gekijouban Mahou Shoujo Madoka Magica: Walpurgis no Kaiten', 6),
  ('langkhao-2026', 'movie', 'gekijouban-mononoke-dai-san-shou', 'Gekijouban Mononoke: Dai-san-shou', 7),
  ('langkhao-2026', 'movie', 'gintama-yoshiwara-enjou-hen', 'Gintama: Yoshiwara Enjou-hen', 8),
  ('langkhao-2026', 'movie', 'kidou-keisatsu-patlabor-ezy', 'Kidou Keisatsu Patlabor EZY', 9),
  ('langkhao-2026', 'movie', 'kidou-senshi-gundam-senkou-no-hathaway-kiruke-no-majo', 'Kidou Senshi Gundam: Senkou no Hathaway - Kiruke no Majo', 10),
  ('langkhao-2026', 'movie', 'meitantei-conan-dai-30-gou-satsujin-jiken', 'Meitantei Conan: Dai 30-gou Satsujin Jiken', 11),
  ('langkhao-2026', 'movie', 'meitantei-conan-highway-no-datenshi', 'Meitantei Conan: Highway no Datenshi', 12),
  ('langkhao-2026', 'movie', 'seishun-buta-yarou-wa-dear-friend-no-yume-wo-minai', 'Seishun Buta Yarou wa Dear Friend no Yume wo Minai', 13),
  ('langkhao-2026', 'movie', 'tensei-shitara-slime-datta-ken-soukai-no-namida-hen', 'Tensei Shitara Slime Datta Ken: Soukai no Namida-hen', 14);
commit;
