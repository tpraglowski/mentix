// MENTIX — wbudowane zestawy z innych przedmiotów. Zapis pytań opisany na górze zestawy-mat.js (pierwsza odpowiedź = dobra).
(function () {
  'use strict';
  const T = Q.sets.text, P = Q.sets.pairs;

  // ==================== HISTORIA ====================
  T('his', '🔺', 'Starożytny Egipt', 'Klasa 5', `
Władca starożytnego Egiptu to…|faraon|cesarz|konsul|król
Nad jaką rzeką powstał starożytny Egipt?|Nil|Tygrys|Eufrat|Ganges
Egipskie pismo obrazkowe to…|hieroglify|runy|pismo klinowe|alfabet łaciński
W piramidach w Gizie chowano…|faraonów|niewolników|żołnierzy|kupców
Na czym pisali Egipcjanie?|na papirusie|na papierze|na pergaminie z Pergamonu|na bambusie
Zabalsamowane ciało zmarłego to…|mumia|sfinks|sarkofag|obelisk
Posąg z ciałem lwa i głową człowieka to…|sfinks|kolos|mumia|centaur
Egipski bóg Słońca to…|Ra|Anubis|Zeus|Mars
Którego boga pokazywano z głową szakala?|Anubisa|Ra|Horusa|Ozyrysa
Czyj grobowiec odkrył Howard Carter w 1922 roku?|Tutanchamona|Cheopsa|Kleopatry|Ramzesa II
Ozdobna skrzynia na mumię to…|sarkofag|amfora|obelisk|papirus
+Egipcjanie wierzyli w życie po śmierci.
-Piramida Cheopsa stoi w Grecji.`);
  T('his', '🏺', 'Starożytna Grecja', 'Klasa 5', `
Rządy ludu to po grecku…|demokracja|monarchia|tyrania|oligarchia
Igrzyska olimpijskie odbywały się ku czci…|Zeusa|Apolla|Aresa|Hadesa
Greckie miasto-państwo to…|polis|forum|prowincja|nom
Które miasto słynęło ze świetnych wojowników?|Sparta|Ateny|Korynt|Teby
Główny plac w greckim mieście to…|agora|forum|arena|akropol
Świątynia Ateny na Akropolu to…|Partenon|Koloseum|Panteon|Luwr
Który filozof był nauczycielem Aleksandra Wielkiego?|Arystoteles|Sokrates|Platon|Tales
Bitwa pod Maratonem odbyła się w roku…|490 p.n.e.|753 p.n.e.|44 p.n.e.|1410
Greccy aktorzy występowali w…|maskach|zbrojach|togach senatorskich|hełmach
Autor „Iliady” i „Odysei” to…|Homer|Wergiliusz|Sofokles|Herodot
Kogo nazywamy „ojcem historii”?|Herodota|Homera|Hipokratesa|Pitagorasa
-W Atenach w głosowaniach brali udział także niewolnicy.
+Starożytne igrzyska odbywały się co 4 lata.`);
  T('his', '🏟️', 'Starożytny Rzym', 'Klasa 5', `
Według legendy Rzym założyli…|Romulus i Remus|Castor i Polluks|Juliusz i August|Lech i Czech
Według legendy Rzym powstał w roku…|753 p.n.e.|476|44 p.n.e.|966
Kto wykarmił Romulusa i Remusa?|wilczyca|lwica|niedźwiedzica|orlica
Walki gladiatorów oglądano w…|Koloseum|Partenonie|Panteonie|termach
Pierwszym cesarzem rzymskim był…|Oktawian August|Juliusz Cezar|Neron|Konstantyn Wielki
Juliusz Cezar zginął w roku…|44 p.n.e.|753 p.n.e.|476|313
Rzymianie mówili po…|łacinie|grecku|włosku|egipsku
Budowla, która doprowadzała wodę do miast, to…|akwedukt|amfiteatr|bazylika|limes
Główny plac w Rzymie to…|Forum Romanum|agora|Akropol|Via Appia
Rzymskie łaźnie to…|termy|cyrki|łuki|kolumny
Cesarstwo zachodniorzymskie upadło w roku…|476|966|1453|313
Rzymski strój obywatela to…|toga|kimono|kontusz|kilt
~Ułóż okresy w dziejach Rzymu od najstarszego:|królestwo|republika|cesarstwo`);
  T('his', '📜', 'Pierwsze cywilizacje i pismo', 'Klasa 5', `
Pismo klinowe wymyślili…|Sumerowie|Grecy|Rzymianie|Słowianie
Mezopotamia leżała między rzekami…|Tygrys i Eufrat|Nil i Niger|Wisła i Odra|Ganges i Indus
Świątynia schodkowa w Mezopotamii to…|zikkurat|piramida|katedra|akropol
Znany kodeks praw spisał król…|Hammurabi|Cheops|Perykles|Salomon
Zasada „oko za oko, ząb za ząb” pochodzi z…|Kodeksu Hammurabiego|Konstytucji 3 maja|Iliady|Dekalogu
Wielki Mur zbudowali…|Chińczycy|Persowie|Japończycy|Hindusi
Papier wynaleziono w…|Chinach|Egipcie|Grecji|Polsce
Religia Izraelitów, pierwsza wielka wiara w jednego Boga, to…|judaizm|buddyzm|hinduizm|islam
Pierwszy alfabet, od którego pochodzi grecki, stworzyli…|Fenicjanie|Wikingowie|Galowie|Aztekowie
Człowiek, który żyje z polowania i ciągle się przenosi, prowadzi życie…|koczownicze|osiadłe|miejskie|dworskie
Umownie za początek historii uznajemy wynalezienie…|pisma|koła|ognia|żelaza
~Ułóż epoki od najstarszej:|epoka kamienia|epoka brązu|epoka żelaza`);
  T('his', '🏰', 'Średniowiecze: rycerze i zamki', 'Klasa 5–6', `
Uroczyste nadanie tytułu rycerza to…|pasowanie|koronacja|hołd|chrzest
Młody pomocnik rycerza to…|giermek|wasal|mnich|senior
Rów z wodą wokół zamku to…|fosa|baszta|dziedziniec|lochy
Most, który można było podnieść, to most…|zwodzony|wiszący|akweduktowy|obrotowy
Pokazowe walki rycerzy to…|turniej|krucjata|igrzyska|polowanie
Mnisi mieszkali w…|klasztorach|zamkach|koszarach|termach
Ten, kto otrzymywał ziemię od seniora, to…|wasal|król|kupiec|błazen
Wyprawy rycerzy do Ziemi Świętej to…|krucjaty|rozbiory|powstania|elekcje
Styl z ostrymi łukami i wysokimi wieżami to…|gotyk|barok|renesans|klasycyzm
Styl z grubymi murami i małymi oknami to…|romański|gotycki|secesja|rokoko
Ręcznym przepisywaniem książek zajmowali się…|mnisi|rycerze|kupcy|chłopi
Rzemieślnicy jednego zawodu łączyli się w…|cechy|zakony|hordy|sejmy
Epidemia, która zabiła w XIV wieku ogromną część Europy, to…|dżuma|grypa|odra|ospa`);
  T('his', '🦅', 'Początki Polski i Piastowie', 'Klasa 5–6', `
Chrzest Polski odbył się w roku…|966|1025|1410|1138
Pierwszy historyczny władca Polski to…|Mieszko I|Bolesław Chrobry|Piast Kołodziej|Lech
Żona Mieszka I, czeska księżniczka, to…|Dobrawa|Jadwiga|Bona|Kinga
Pierwszym koronowanym królem Polski był…|Bolesław Chrobry|Mieszko I|Kazimierz Wielki|Władysław Łokietek
Koronacja Bolesława Chrobrego odbyła się w roku…|1025|966|1000|1138
Zjazd gnieźnieński odbył się w roku…|1000|966|1410|1364
Kto „zastał Polskę drewnianą, a zostawił murowaną”?|Kazimierz Wielki|Mieszko II|Bolesław Krzywousty|Zygmunt Stary
Kto podzielił Polskę między synów w testamencie z 1138 roku?|Bolesław Krzywousty|Bolesław Chrobry|Władysław Łokietek|Mieszko I
Akademię Krakowską założono w roku…|1364|1025|1410|1569
Kto sprowadził Krzyżaków do Polski?|Konrad Mazowiecki|Kazimierz Wielki|Mieszko I|Władysław Jagiełło
Plemię, od którego Polska wzięła nazwę, to…|Polanie|Wiślanie|Pomorzanie|Ślężanie
~Ułóż władców od najdawniejszego:|Mieszko I|Bolesław Chrobry|Bolesław Krzywousty|Kazimierz Wielki`);
  T('his', '⚔️', 'Jagiellonowie i Krzyżacy', 'Klasa 5–6', `
Bitwa pod Grunwaldem odbyła się w roku…|1410|1385|1466|1569
Kto dowodził wojskami polsko-litewskimi pod Grunwaldem?|Władysław Jagiełło|Kazimierz Wielki|Jan III Sobieski|Stefan Batory
Wielki mistrz krzyżacki, który zginął pod Grunwaldem, to…|Ulrich von Jungingen|Albrecht Hohenzollern|Konrad Wallenrod|Hermann von Salza
Unia w Krewie z 1385 roku połączyła Polskę z…|Litwą|Czechami|Szwecją|Węgrami
Żoną Jagiełły i królem Polski była…|Jadwiga|Bona Sforza|Anna Jagiellonka|Dobrawa
Stolicą państwa krzyżackiego był…|Malbork|Kraków|Gdańsk|Toruń
Hołd pruski odbył się w roku…|1525|1410|1466|1572
Unia lubelska z 1569 roku utworzyła…|Rzeczpospolitą Obojga Narodów|Królestwo Pruskie|Święte Cesarstwo Rzymskie|Księstwo Warszawskie
Włoska żona Zygmunta Starego to…|Bona Sforza|Jadwiga|Marysieńka|Dobrawa
Ostatnim Jagiellonem na polskim tronie był…|Zygmunt August|Kazimierz Jagiellończyk|Henryk Walezy|Stefan Batory
Drugi pokój toruński z 1466 roku oddał Polsce…|Pomorze Gdańskie|Śląsk|Lwów|Smoleńsk
Dzwon na Wawelu nosi imię…|Zygmunt|Kazimierz|Władysław|Stefan`);
  T('his', '👑', 'Królowie elekcyjni i wojny XVII wieku', 'Klasa 6', `
Pierwszy król wybrany w wolnej elekcji to…|Henryk Walezy|Stefan Batory|Zygmunt III Waza|Jan Kazimierz
Kto przeniósł siedzibę królów z Krakowa do Warszawy?|Zygmunt III Waza|Stefan Batory|Zygmunt August|Jan III Sobieski
Najazd Szwedów na Polskę w 1655 roku to…|potop|zabory|wolna elekcja|rokosz
Klasztor, który obronił się przed Szwedami, to…|Jasna Góra|Tyniec|Wawel|Święty Krzyż
Kto pokonał Turków pod Wiedniem?|Jan III Sobieski|Stefan Batory|Jan Kazimierz|August II Mocny
Bitwa pod Wiedniem odbyła się w roku…|1683|1605|1655|1410
Słynna polska jazda ze skrzydłami to…|husaria|ułani|szwoleżerowie|dragoni
Zerwanie sejmu przez jednego posła umożliwiało…|liberum veto|neminem captivabimus|pacta conventa|non possumus
Przywódcą powstania kozackiego na Ukrainie był…|Bohdan Chmielnicki|Stefan Czarniecki|Janusz Radziwiłł|Jerzy Lubomirski
Kto jest autorem dzieła „O obrotach sfer niebieskich”?|Mikołaj Kopernik|Galileusz|Jan Heweliusz|Jan Kochanowski
Bitwa pod Kircholmem (1605) była zwycięstwem nad…|Szwedami|Turkami|Krzyżakami|Tatarami
Król, który złożył śluby lwowskie, to…|Jan Kazimierz|Władysław IV|Michał Korybut Wiśniowiecki|Zygmunt III Waza`);
  T('his', '✂️', 'Rozbiory i Konstytucja 3 maja', 'Klasa 6–7', `
Ostatni król Polski to…|Stanisław August Poniatowski|August III Sas|Jan III Sobieski|Stanisław Leszczyński
W którym roku uchwalono Konstytucję 3 maja?|1791|1772|1795|1918
Które państwo NIE brało udziału w rozbiorach?|Francja|Rosja|Prusy|Austria
Pierwszy rozbiór Polski był w roku…|1772|1791|1793|1795
Trzeci rozbiór Polski był w roku…|1795|1772|1793|1815
Kto nie wziął udziału w drugim rozbiorze?|Austria|Prusy|Rosja|wszyscy wzięli
Przywódcą powstania z 1794 roku był…|Tadeusz Kościuszko|Józef Piłsudski|Romuald Traugutt|Józef Wybicki
Chłopi z kosami zasłynęli w bitwie pod…|Racławicami|Grunwaldem|Wiedniem|Cedynią
Przeciwnicy Konstytucji 3 maja zawiązali konfederację…|targowicką|barską|warszawską|tyszowiecką
Konstytucja 3 maja zniosła…|liberum veto|monarchię|sejm|szlachtę
Ile lat mniej więcej Polski nie było na mapie?|123|50|200|75
+Konstytucję 3 maja uważa się za pierwszą nowoczesną konstytucję w Europie.
~Ułóż wydarzenia od najwcześniejszego:|I rozbiór|Konstytucja 3 maja|II rozbiór|III rozbiór`);
  T('his', '🎖️', 'Polskie powstania', 'Klasa 7', `
Powstanie listopadowe wybuchło w roku…|1830|1863|1794|1918
Powstanie styczniowe wybuchło w roku…|1863|1830|1846|1905
Zryw podchorążych w Noc Listopadową zaczął się w…|Warszawie|Krakowie|Poznaniu|Wilnie
Ostatni przywódca powstania styczniowego to…|Romuald Traugutt|Piotr Wysocki|Tadeusz Kościuszko|Józef Chłopicki
Które powstanie skończyło się zwycięstwem?|wielkopolskie|styczniowe|listopadowe|krakowskie
Powstanie wielkopolskie wybuchło w roku…|1918|1830|1863|1944
Ile było powstań śląskich?|3|1|2|5
Powstanie warszawskie wybuchło…|1 sierpnia 1944|1 września 1939|19 kwietnia 1943|11 listopada 1918
Ile dni trwało powstanie warszawskie?|63|20|123|30
Powstanie w getcie warszawskim wybuchło w roku…|1943|1939|1944|1945
Kto dowodził sprzysiężeniem, które rozpoczęło powstanie listopadowe?|Piotr Wysocki|Romuald Traugutt|Józef Haller|Wojciech Korfanty
Przywódcą trzeciego powstania śląskiego był…|Wojciech Korfanty|Ignacy Paderewski|Józef Piłsudski|Roman Dmowski
~Ułóż powstania od najdawniejszego:|kościuszkowskie|listopadowe|styczniowe|warszawskie`);
  T('his', '🎩', 'Napoleon i rewolucje', 'Klasa 6–7', `
Rewolucja francuska zaczęła się w roku…|1789|1776|1815|1848
Zdobyte przez lud paryskie więzienie to…|Bastylia|Luwr|Wersal|Tower
Hasło rewolucji francuskiej to wolność, równość i…|braterstwo|wiara|honor|ojczyzna
Król Francji ścięty w czasie rewolucji to…|Ludwik XVI|Ludwik XIV|Karol X|Napoleon III
Napoleon został cesarzem Francuzów w roku…|1804|1789|1815|1821
Ostateczną klęskę Napoleon poniósł pod…|Waterloo|Austerlitz|Jeną|Wagram
Napoleon utworzył w 1807 roku…|Księstwo Warszawskie|Królestwo Polskie|Rzeczpospolitą Krakowską|Wolne Miasto Gdańsk
Wyprawa Napoleona z 1812 roku na… zakończyła się klęską.|Rosję|Anglię|Hiszpanię|Egipt
„Mazurek Dąbrowskiego” powstał we…|Włoszech|Francji|Polsce|Austrii
Autorem słów „Mazurka Dąbrowskiego” jest…|Józef Wybicki|Jan Henryk Dąbrowski|Adam Mickiewicz|Fryderyk Chopin
Deklarację niepodległości USA ogłoszono w roku…|1776|1789|1492|1812
Pierwszym prezydentem USA był…|George Washington|Abraham Lincoln|Thomas Jefferson|Benjamin Franklin
Rewolucja przemysłowa zaczęła się w…|Anglii|Polsce|Rosji|Hiszpanii`);
  T('his', '🪖', 'I wojna światowa i niepodległość', 'Klasa 7', `
I wojna światowa wybuchła w roku…|1914|1918|1939|1905
I wojna światowa skończyła się w roku…|1918|1914|1920|1945
Kogo zabito w Sarajewie w 1914 roku?|arcyksięcia Franciszka Ferdynanda|cara Mikołaja II|cesarza Wilhelma II|Józefa Piłsudskiego
Polska odzyskała niepodległość w roku…|1918|1914|1920|1945
Narodowe Święto Niepodległości obchodzimy…|11 listopada|3 maja|1 września|15 sierpnia
Kto został Naczelnikiem Państwa w 1918 roku?|Józef Piłsudski|Roman Dmowski|Ignacy Paderewski|Wincenty Witos
Słynny pianista, który został premierem Polski, to…|Ignacy Paderewski|Fryderyk Chopin|Artur Rubinstein|Karol Szymanowski
Bitwa Warszawska z bolszewikami była w roku…|1920|1918|1939|1914
Bitwę Warszawską nazywamy też…|Cudem nad Wisłą|Potopem|Nocą Listopadową|Wiosną Ludów
Traktat pokojowy z 1919 roku podpisano w…|Wersalu|Berlinie|Rydze|Jałcie
Walki z ukrycia w długich rowach to wojna…|okopowa|błyskawiczna|podjazdowa|morska
Pierwszym prezydentem Polski był…|Gabriel Narutowicz|Józef Piłsudski|Stanisław Wojciechowski|Ignacy Mościcki`);
  T('his', '🚢', 'Dwudziestolecie międzywojenne', 'Klasa 7', `
Nowe polskie miasto portowe zbudowane w II RP to…|Gdynia|Gdańsk|Szczecin|Kołobrzeg
Nową polską walutą od 1924 roku był…|złoty|rubel|marka|talar
Reformę waluty przeprowadził…|Władysław Grabski|Eugeniusz Kwiatkowski|Wincenty Witos|Józef Beck
Przewrót majowy Piłsudskiego był w roku…|1926|1918|1935|1921
Skrót COP oznacza…|Centralny Okręg Przemysłowy|Centrum Obrony Polski|Cywilną Ochronę Państwa|Centralny Oddział Policji
Budowę portu w Gdyni wspierał…|Eugeniusz Kwiatkowski|Władysław Grabski|Roman Dmowski|Wojciech Korfanty
Kobiety w Polsce otrzymały prawa wyborcze w roku…|1918|1945|1791|1989
Wielki kryzys gospodarczy zaczął się w roku…|1929|1914|1918|1939
Naziści doszli do władzy w Niemczech w roku…|1933|1918|1939|1923
Józef Piłsudski zmarł w roku…|1935|1918|1939|1926
Przywódcą włoskich faszystów był…|Benito Mussolini|Adolf Hitler|Józef Stalin|Francisco Franco
Pierwszą konstytucję II RP, marcową, uchwalono w roku…|1921|1918|1935|1791`);
  T('his', '🕊️', 'II wojna światowa: Polska', 'Klasa 8', `
II wojna światowa wybuchła…|1 września 1939|17 września 1939|11 listopada 1918|22 czerwca 1941
ZSRR zaatakował Polskę…|17 września 1939|1 września 1939|1 sierpnia 1944|8 maja 1945
Polska placówka, która broniła się w Gdańsku od pierwszych strzałów, to…|Westerplatte|Hel|Gdynia|Malbork
Armia podziemna w okupowanej Polsce to…|Armia Krajowa|Legiony Polskie|Husaria|Armia Czerwona
Największy niemiecki obóz koncentracyjny i zagłady to…|Auschwitz-Birkenau|Majdanek|Stutthof|Dachau
W 1940 roku NKWD zamordowało polskich oficerów m.in. w…|Katyniu|Jałcie|Londynie|Narwiku
Kto złamał szyfr Enigmy przed wojną?|Rejewski, Różycki i Zygalski|Alek, Zośka i Rudy|Skłodowska i Curie|Anders i Sikorski
Monte Cassino zdobył korpus generała…|Andersa|Sikorskiego|Maczka|Kleeberga
Dywizjon 303 walczył w bitwie o…|Anglię|Warszawę|Berlin|Moskwę
Kto uratował około 2500 dzieci z getta?|Irena Sendlerowa|Emilia Plater|Maria Konopnicka|Wanda Rutkiewicz
Zbrodnia ludobójstwa na Żydach to…|Holokaust|potop|Blitzkrieg|apartheid
„Szare Szeregi” to w czasie wojny kryptonim…|harcerzy|lotników|marynarzy|lekarzy
Niedźwiedź, który był z żołnierzami gen. Andersa, to…|Wojtek|Miś|Bruno|Tadek`);
  T('his', '🌐', 'II wojna światowa: świat', 'Klasa 8', `
Przywódcą III Rzeszy był…|Adolf Hitler|Benito Mussolini|Józef Stalin|Winston Churchill
Premierem Wielkiej Brytanii przez większość wojny był…|Winston Churchill|Neville Chamberlain|Franklin Roosevelt|Charles de Gaulle
Japonia zaatakowała bazę Pearl Harbor w roku…|1941|1939|1944|1945
Lądowanie aliantów w Normandii było w roku…|1944|1940|1941|1945
Pierwszą bombę atomową zrzucono na…|Hiroszimę|Nagasaki|Tokio|Berlin
Niemcy zaatakowały ZSRR w roku…|1941|1939|1943|1945
Wojna w Europie zakończyła się w maju…|1945|1944|1946|1943
Krajami „osi” były Niemcy, Włochy i…|Japonia|Francja|USA|Chiny
„Wojna błyskawiczna” po niemiecku to…|Blitzkrieg|Panzer|Luftwaffe|Anschluss
Wielka bitwa, która zatrzymała Niemców w ZSRR w 1943, to bitwa pod…|Stalingradem|Waterloo|Verdun|Kijowem
Wielka trójka spotkała się w lutym 1945 w…|Jałcie|Paryżu|Wersalu|Rzymie
Po wojnie powstała organizacja pilnująca pokoju, czyli…|ONZ|NATO|Liga Narodów|RWPG
Zbrodniarzy niemieckich sądzono w…|Norymberdze|Berlinie|Monachium|Hadze`);
  T('his', '✌️', 'PRL i Solidarność', 'Klasa 8', `
Skrót PRL oznacza…|Polska Rzeczpospolita Ludowa|Polska Republika Lecha|Polski Ruch Ludowy|Polska Rada Ludowa
Przywódcą „Solidarności” był…|Lech Wałęsa|Edward Gierek|Wojciech Jaruzelski|Władysław Gomułka
Stan wojenny wprowadzono…|13 grudnia 1981|4 czerwca 1989|1 września 1939|31 sierpnia 1980
Porozumienia sierpniowe podpisano w roku…|1980|1970|1981|1989
Karol Wojtyła został papieżem w roku…|1978|1980|1989|2005
Częściowo wolne wybory odbyły się 4 czerwca…|1989|1980|1991|1981
Rozmowy władzy z opozycją w 1989 roku to…|Okrągły Stół|Poznański Czerwiec|Grudzień 1970|Wielka Czwórka
Kto wprowadził stan wojenny?|Wojciech Jaruzelski|Lech Wałęsa|Edward Gierek|Bolesław Bierut
Pierwszy niekomunistyczny premier po wojnie to…|Tadeusz Mazowiecki|Lech Wałęsa|Jerzy Buzek|Leszek Balcerowicz
Ile żądań spisali strajkujący w Stoczni Gdańskiej?|21|10|13|50
W PRL wiele towarów można było kupić tylko na…|kartki|raty|bony z banku|karty płatnicze
Mur dzielący Berlin upadł w roku…|1989|1961|1945|1991
Polska wstąpiła do Unii Europejskiej w roku…|2004|1999|1989|2007
Polska wstąpiła do NATO w roku…|1999|2004|1989|1991`);
  T('his', '⛵', 'Wielkie odkrycia geograficzne', 'Klasa 5–6', `
Kolumb dopłynął do Ameryki w roku…|1492|1410|1519|1776
Kolumb szukał drogi morskiej do…|Indii|Afryki|Australii|Grenlandii
Drogę morską do Indii wokół Afryki odkrył…|Vasco da Gama|Krzysztof Kolumb|Ferdynand Magellan|James Cook
Pierwszą wyprawę dookoła świata rozpoczął…|Ferdynand Magellan|Krzysztof Kolumb|Marco Polo|Amerigo Vespucci
Od czyjego imienia pochodzi nazwa Ameryki?|Amerigo Vespucciego|Krzysztofa Kolumba|Ferdynanda Corteza|Henryka Żeglarza
Państwo Azteków podbił…|Hernán Cortés|Francisco Pizarro|Vasco da Gama|Magellan
Państwo Inków podbił…|Francisco Pizarro|Hernán Cortés|Krzysztof Kolumb|Marco Polo
Z Ameryki do Europy trafiły…|ziemniaki i pomidory|pszenica i żyto|jabłka i gruszki|konie i krowy
Przyrząd, który wskazuje północ, to…|kompas|sekstans|luneta|barometr
Statki Kolumba to Santa Maria, Pinta i…|Niña|Victoria|Titanic|Mayflower
Kolumb płynął w służbie królów…|Hiszpanii|Portugalii|Anglii|Francji
Kupiec z Wenecji, który opisał podróż do Chin, to…|Marco Polo|Galileusz|Vasco da Gama|Magellan`);
  T('his', '💡', 'Wynalazki i wynalazcy', 'Kto to wymyślił?', `
Druk z ruchomą czcionką w Europie wprowadził…|Jan Gutenberg|Leonardo da Vinci|Isaac Newton|Galileusz
Ulepszona maszyna parowa to dzieło…|Jamesa Watta|Thomasa Edisona|Nikoli Tesli|Alfreda Nobla
Pierwszy lot samolotem wykonali bracia…|Wright|Lumière|Grimm|Montgolfier
Kino wynaleźli bracia…|Lumière|Wright|Montgolfier|Grimm
Balon na ogrzane powietrze zbudowali bracia…|Montgolfier|Wright|Lumière|Grimm
Telefon opatentował…|Alexander Graham Bell|Thomas Edison|Samuel Morse|Guglielmo Marconi
Dynamit wynalazł…|Alfred Nobel|Albert Einstein|Louis Pasteur|James Watt
Lampę naftową wynalazł…|Ignacy Łukasiewicz|Mikołaj Kopernik|Jan Heweliusz|Jan Szczepanik
Penicylinę odkrył…|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner
Pierwszą szczepionkę (na ospę) stworzył…|Edward Jenner|Alexander Fleming|Louis Pasteur|Albert Sabin
Alfabet z wypukłych punktów dla niewidomych stworzył Louis…|Braille|Pasteur|Morse|Daguerre
Polon i rad odkryli Maria Skłodowska-Curie i…|Piotr Curie|Albert Einstein|Henri Becquerel|Ernest Rutherford
Pierwszy człowiek na Księżycu to…|Neil Armstrong|Jurij Gagarin|Buzz Aldrin|Mirosław Hermaszewski`);
  P('his', '📅', 'Najważniejsze daty w historii', 'Klasy 5–8', 'W którym roku? {}', 'Co wydarzyło się w roku {}?', 'chrzest Polski=966;koronacja Bolesława Chrobrego=1025;bitwa pod Grunwaldem=1410;odkrycie Ameryki przez Kolumba=1492;unia lubelska=1569;bitwa pod Wiedniem=1683;pierwszy rozbiór Polski=1772;Konstytucja 3 maja=1791;trzeci rozbiór Polski=1795;wybuch powstania listopadowego=1830;wybuch powstania styczniowego=1863;wybuch I wojny światowej=1914;odzyskanie niepodległości przez Polskę=1918;Bitwa Warszawska=1920;wybuch II wojny światowej=1939;wybuch powstania warszawskiego=1944;wejście Polski do Unii Europejskiej=2004;lądowanie na Księżycu=1969');
  T('his', '🇵🇱', 'Polskie symbole i legendy', 'Klasa 4', `
Barwy polskiej flagi to…|biały i czerwony|czerwony i niebieski|biały i niebieski|żółty i czerwony
Godło Polski to…|orzeł biały w koronie|czarny orzeł|lew w koronie|biały koń
Hymn Polski to…|Mazurek Dąbrowskiego|Rota|Bogurodzica|Oda do radości
Legendarny założyciel Gniezna to…|Lech|Czech|Rus|Krak
Smok mieszkał pod…|Wawelem|Giewontem|Jasną Górą|Zamkiem Królewskim w Warszawie
Kto według legendy pokonał smoka wawelskiego?|szewczyk Dratewka (Skuba)|Wars|Jan Sobieski|pan Twardowski
Księżniczka, która nie chciała Niemca, to…|Wanda|Kinga|Sawa|Dobrawa
Zły władca zjedzony przez myszy to…|Popiel|Piast|Krak|Ziemowit
Warszawa wzięła nazwę (według legendy) od Warsa i…|Sawy|Wandy|Ewy|Bazyliszka
Na Księżycu według legendy siedzi…|pan Twardowski|Lech|Skarbnik|Janosik
Melodia grana z wieży kościoła Mariackiego w Krakowie to…|hejnał|mazurek|kolęda|polonez
Potwór, który zabijał wzrokiem w Warszawie, to…|bazyliszek|smok|wilkołak|utopiec
Śpiący rycerze według legendy czekają pod…|Giewontem|Rysami|Śnieżką|Babią Górą`);

  // ==================== GEOGRAFIA ====================
  P('geo', '🏙️', 'Stolice Europy: runda 2', 'Klasy 6–8', 'Stolica kraju {} to…', '{} to stolica kraju…', 'Słowacja=Bratysława;Austria=Wiedeń;Belgia=Bruksela;Holandia=Amsterdam;Dania=Kopenhaga;Finlandia=Helsinki;Estonia=Tallinn;Łotwa=Ryga;Białoruś=Mińsk;Rumunia=Bukareszt;Bułgaria=Sofia;Chorwacja=Zagrzeb;Serbia=Belgrad;Słowenia=Lublana;Irlandia=Dublin;Islandia=Reykjavík;Szwajcaria=Berno;Albania=Tirana');
  P('geo', '🏯', 'Stolice Azji', 'Klasy 7–8', 'Stolica kraju {} to…', '{} to stolica kraju…', 'Chiny=Pekin;Japonia=Tokio;Indie=Nowe Delhi;Korea Południowa=Seul;Tajlandia=Bangkok;Wietnam=Hanoi;Turcja=Ankara;Iran=Teheran;Irak=Bagdad;Arabia Saudyjska=Rijad;Mongolia=Ułan Bator;Nepal=Katmandu;Filipiny=Manila;Pakistan=Islamabad;Afganistan=Kabul;Gruzja=Tbilisi');
  P('geo', '🦁', 'Stolice Afryki', 'Dla mistrzów geografii', 'Stolica kraju {} to…', '{} to stolica kraju…', 'Egipt=Kair;Maroko=Rabat;Tunezja=Tunis;Algieria=Algier;Libia=Trypolis;Kenia=Nairobi;Etiopia=Addis Abeba;Nigeria=Abudża;Ghana=Akra;Senegal=Dakar;Uganda=Kampala;Madagaskar=Antananarywa;Angola=Luanda;Zambia=Lusaka;Sudan=Chartum');
  P('geo', '🗽', 'Stolice Ameryk', 'Klasy 7–8', 'Stolica kraju {} to…', '{} to stolica kraju…', 'Stany Zjednoczone=Waszyngton;Kanada=Ottawa;Brazylia=Brasília;Argentyna=Buenos Aires;Chile=Santiago;Peru=Lima;Kolumbia=Bogota;Wenezuela=Caracas;Ekwador=Quito;Kuba=Hawana;Urugwaj=Montevideo;Paragwaj=Asunción;Jamajka=Kingston');
  P('geo', '🏘️', 'Województwa i ich stolice', 'Klasy 4–7', 'Stolica województwa {} to…', '{} to stolica województwa…', 'dolnośląskiego=Wrocław;lubelskiego=Lublin;łódzkiego=Łódź;małopolskiego=Kraków;mazowieckiego=Warszawa;opolskiego=Opole;podkarpackiego=Rzeszów;podlaskiego=Białystok;pomorskiego=Gdańsk;śląskiego=Katowice;świętokrzyskiego=Kielce;warmińsko-mazurskiego=Olsztyn;wielkopolskiego=Poznań;zachodniopomorskiego=Szczecin');
  P('geo', '🧭', 'Na jakim kontynencie?', 'Klasy 5–7', 'Na jakim kontynencie leży {}?', null, 'Brazylia=Ameryka Południowa;Kenia=Afryka;Japonia=Azja;Norwegia=Europa;Kanada=Ameryka Północna;Egipt (większa część)=Afryka;Indie=Azja;Argentyna=Ameryka Południowa;Meksyk=Ameryka Północna;Portugalia=Europa;Wietnam=Azja;Nigeria=Afryka;Peru=Ameryka Południowa;Sydney=Australia;Grecja=Europa;biegun południowy=Antarktyda');
  T('geo', '🗾', 'Polska: geografia', 'Klasy 4–7', `
Najdłuższa rzeka w Polsce to…|Wisła|Odra|Warta|Bug
Najwyższy szczyt w Polsce to…|Rysy|Giewont|Śnieżka|Tarnica
Największe jezioro w Polsce to…|Śniardwy|Mamry|Hańcza|Wigry
Najgłębsze jezioro w Polsce to…|Hańcza|Śniardwy|Mamry|Gopło
Ile województw ma Polska?|16|14|17|49
Najwyższy szczyt Sudetów to…|Śnieżka|Rysy|Babia Góra|Tarnica
Najwyższy szczyt Bieszczadów (w Polsce) to…|Tarnica|Śnieżka|Łysica|Turbacz
Pustynia w Polsce to Pustynia…|Błędowska|Gobi|Kalahari|Mazurska
Rzeka na granicy z Niemcami to…|Odra|Wisła|San|Narew
Kraina tysiąca jezior to…|Mazury|Podhale|Śląsk|Kujawy
Nad jakim morzem leży Polska?|nad Bałtykiem|nad Morzem Północnym|nad Morzem Czarnym|nad Adriatykiem
Znana kopalnia soli znajduje się w…|Wieliczce|Zakopanem|Gdyni|Bełchatowie
Wisła uchodzi do…|Bałtyku|Odry|Morza Czarnego|Warty
Największe miasto w Polsce to…|Warszawa|Kraków|Wrocław|Łódź`);
  T('geo', '🤝', 'Sąsiedzi Polski', 'Klasy 4–6', `
Z iloma krajami graniczy Polska?|7|6|8|5
Polska NIE graniczy z…|Węgrami|Czechami|Litwą|Białorusią
Na zachód od Polski leżą…|Niemcy|Czechy|Ukraina|Litwa
Na południe od Polski leżą Czechy i…|Słowacja|Austria|Węgry|Rumunia
Obwód królewiecki należy do…|Rosji|Litwy|Polski|Białorusi
Z którym krajem Polska ma najdłuższą granicę?|z Czechami|z Niemcami|z Ukrainą|z Litwą
Z którym krajem Polska ma najkrótszą granicę?|z Litwą|z Rosją|z Czechami|ze Słowacją
Walutą Czech jest…|korona|euro|forint|złoty
Walutą Słowacji jest…|euro|korona|lew|hrywna
Walutą Ukrainy jest…|hrywna|rubel|euro|lej
Tatry dzielimy z…|Słowacją|Niemcami|Litwą|Ukrainą
+Litwa jest w Unii Europejskiej.
-Ukraina leży na zachód od Polski.`);
  T('geo', '🏔️', 'Góry świata', 'Klasy 5–8', `
Najwyższy szczyt świata to…|Mount Everest|K2|Mont Blanc|Kilimandżaro
W jakich górach leży Mount Everest?|w Himalajach|w Andach|w Alpach|w Karakorum
Najwyższy szczyt Alp to…|Mont Blanc|Matterhorn|Gerlach|Elbrus
Najwyższy szczyt Afryki to…|Kilimandżaro|Atlas|Synaj|Aconcagua
Najdłuższe pasmo górskie na lądzie to…|Andy|Himalaje|Alpy|Ural
Najwyższy szczyt Ameryki Południowej to…|Aconcagua|Denali|Cotopaxi|Elbrus
Najwyższy szczyt Tatr i Karpat to…|Gerlach|Rysy|Giewont|Krywań
Umowna granica Europy i Azji biegnie przez góry…|Ural|Alpy|Pireneje|Atlas
Góry między Francją i Hiszpanią to…|Pireneje|Alpy|Apeniny|Karpaty
Góry we Włoszech wzdłuż całego półwyspu to…|Apeniny|Pireneje|Sudety|Bałkany
Pierwszy na Mount Evereście stanął Edmund Hillary i…|Tenzing Norgay|Jerzy Kukuczka|Reinhold Messner|Krzysztof Wielicki
Pierwsza Polka na Mount Evereście to…|Wanda Rutkiewicz|Kinga Baranowska|Anna Czerwińska|Martyna Wojciechowska
Ile jest ośmiotysięczników?|14|8|10|20`);
  T('geo', '🌊', 'Rzeki, morza i oceany', 'Klasy 5–8', `
Największy ocean to…|Spokojny|Atlantycki|Indyjski|Arktyczny
Najgłębsze miejsce w oceanie to Rów…|Mariański|Portorykański|Filipiński|Atakamski
Przez Paryż płynie…|Sekwana|Tamiza|Ren|Dunaj
Przez Londyn płynie…|Tamiza|Sekwana|Łaba|Tybr
Przez Rzym płynie…|Tybr|Pad|Dunaj|Ebro
Przez Wiedeń, Bratysławę i Budapeszt płynie…|Dunaj|Ren|Wołga|Dniepr
Najdłuższa rzeka Europy to…|Wołga|Dunaj|Ren|Wisła
Amazonka płynie przez…|Amerykę Południową|Afrykę|Azję|Amerykę Północną
Najgłębsze jezioro świata to…|Bajkał|Wiktorii|Górne|Śniardwy
Kanał łączący Morze Śródziemne i Czerwone to Kanał…|Sueski|Panamski|Kiloński|Koryncki
Bardzo słone jezioro między Izraelem i Jordanią to Morze…|Martwe|Czarne|Białe|Żółte
Między Europą i Ameryką leży Ocean…|Atlantycki|Spokojny|Indyjski|Południowy
Miejsce, gdzie rzeka wpada do morza, to…|ujście|źródło|dorzecze|koryto`);
  T('geo', '🧭', 'Mapa i kierunki świata', 'Klasa 4', `
Na mapie północ jest zwykle…|u góry|na dole|po prawej|po lewej
Wschód oznaczamy literą…|E|W|S|N
Południe oznaczamy literą…|S|N|E|W
Słońce wschodzi na…|wschodzie|zachodzie|północy|południu
Gdy stoisz twarzą na północ, po prawej masz…|wschód|zachód|południe|północ
Między północą i wschodem leży…|północny wschód|południowy zachód|północny zachód|południowy wschód
Kolorem niebieskim na mapie oznaczamy…|wodę|góry|lasy|drogi
Kolor zielony na mapie fizycznej oznacza…|niziny|wysokie góry|pustynie|morza
Objaśnienie znaków na mapie to…|legenda|skala|poziomica|azymut
Linia łącząca punkty o tej samej wysokości to…|poziomica|południk|równik|azymut
W południe Słońce w Polsce widzimy na…|południu|północy|wschodzie|zachodzie
Igła kompasu pokazuje…|północ|zachód|wschód|góry
Kąt między północą a kierunkiem marszu to…|azymut|skala|szerokość|legenda`);
  T('geo', '🌐', 'Ziemia: ruchy i współrzędne', 'Klasy 5–7', `
Obrót Ziemi wokół własnej osi trwa około…|24 godziny|12 godzin|30 dni|365 dni
Obieg Ziemi wokół Słońca trwa około…|365 dni|24 godziny|30 dni|100 dni
Rok przestępny ma…|366 dni|365 dni|364 dni|360 dni
Równik ma szerokość geograficzną…|0°|90°|180°|45°
Południk 0° przechodzi przez…|Greenwich|Paryż|Nowy Jork|Warszawę
Bieguny mają szerokość geograficzną…|90°|0°|180°|60°
Dzień i noc są skutkiem…|obrotu Ziemi wokół osi|obiegu wokół Słońca|ruchu Księżyca|wiatru
Pory roku są skutkiem obiegu Ziemi i…|nachylenia jej osi|ruchu Księżyca|prądów morskich|wielkości Słońca
Najdłuższy dzień w Polsce jest w…|czerwcu|marcu|wrześniu|grudniu
Gdy w Polsce jest zima, w Australii jest…|lato|zima|wiosna|jesień
Ziemia obraca się z zachodu na…|wschód|zachód|północ|południe
Linie łączące bieguny to…|południki|równoleżniki|poziomice|zwrotniki
Ile stref czasowych umownie ma Ziemia?|24|12|7|60`);
  T('geo', '🌋', 'Wulkany, trzęsienia i skały', 'Klasy 5–8', `
Płynna skała pod powierzchnią Ziemi to…|magma|lawa|popiół|bazalt
Magma, która wypłynęła na powierzchnię, to…|lawa|granit|gejzer|krater
Wulkan, który zniszczył Pompeje, to…|Wezuwiusz|Etna|Fudżi|Krakatau
Największy czynny wulkan na Sycylii to…|Etna|Wezuwiusz|Hekla|Fudżi
Słynny wulkan w Japonii to…|Fudżi|Etna|Kilimandżaro|Mauna Loa
Gorące źródło, które co jakiś czas tryska wodą, to…|gejzer|krater|wodospad|lawina
Ogromna fala po trzęsieniu dna morza to…|tsunami|tajfun|tornado|przypływ
Siłę trzęsień opisuje skala…|Richtera|Celsjusza|Beauforta|Mohsa
Najtwardszy minerał to…|diament|kwarc|gips|talk
Granit to skała…|magmowa|osadowa|przeobrażona|sztuczna
Wapień to skała…|osadowa|magmowa|przeobrażona|wulkaniczna
Marmur powstaje z…|wapienia|granitu|piasku|węgla
Twarda zewnętrzna warstwa Ziemi to…|skorupa ziemska|jądro|płaszcz|atmosfera`);
  T('geo', '🌦️', 'Pogoda i klimat', 'Klasy 4–7', `
Temperaturę mierzymy…|termometrem|barometrem|deszczomierzem|wiatromierzem
Ciśnienie powietrza mierzymy…|barometrem|termometrem|higrometrem|kompasem
Wilgotność powietrza mierzymy…|higrometrem|barometrem|termometrem|sekundomierzem
Ciśnienie atmosferyczne podajemy w…|hektopaskalach|stopniach|milimetrach|metrach na sekundę
Opad w postaci lodowych kulek to…|grad|szron|rosa|mgła
Kropelki wody na trawie rano to…|rosa|szadź|grad|deszcz
Chmura tuż przy ziemi to…|mgła|rosa|cirrus|tęcza
Polska leży w klimacie…|umiarkowanym|zwrotnikowym|równikowym|polarnym
Najgorętszy w ciągu roku pas Ziemi to okolice…|równika|bieguna|koła podbiegunowego|południka 0°
Kolory tęczy są zawsze w tej samej…|kolejności|długości|temperaturze|chmurze
Najpierw widzimy błyskawicę, a grzmot słyszymy później, bo…|światło jest szybsze od dźwięku|dźwięk jest szybszy|grzmot powstaje później|chmura go zatrzymuje
Człowiek, który przewiduje pogodę, to…|meteorolog|astronom|geolog|archeolog
Wiatr wiejący w górach, ciepły i porywisty, to w Polsce…|halny|bryza|monsun|pasat`);
  T('geo', '🏞️', 'Parki narodowe Polski', 'Klasy 5–7', `
Żubry żyją w Parku Narodowym…|Białowieskim|Słowińskim|Ojcowskim|Wolińskim
Symbolem Tatrzańskiego Parku Narodowego jest…|kozica|żubr|bóbr|łoś
Ruchome wydmy zobaczysz w Parku Narodowym…|Słowińskim|Tatrzańskim|Pienińskim|Bieszczadzkim
Maczuga Herkulesa stoi w Parku Narodowym…|Ojcowskim|Karkonoskim|Kampinoskim|Wigierskim
Tuż przy Warszawie leży Park Narodowy…|Kampinoski|Białowieski|Babiogórski|Magurski
Tratwami po Dunajcu spłyniesz w Parku Narodowym…|Pienińskim|Ojcowskim|Wolińskim|Biebrzańskim
Śnieżka leży w Parku Narodowym…|Karkonoskim|Tatrzańskim|Bieszczadzkim|Gorczańskim
Symbolem Biebrzańskiego Parku Narodowego jest…|batalion|orzeł|kozica|salamandra
Błędne Skały i Szczeliniec są w Parku Narodowym Gór…|Stołowych|Świętokrzyskich|Opawskich|Izerskich
Najmniejszy polski park narodowy to…|Ojcowski|Biebrzański|Tatrzański|Kampinoski
Największy polski park narodowy to…|Biebrzański|Ojcowski|Pieniński|Wigierski
Ile jest w Polsce parków narodowych?|23|10|16|49`);
  P('geo', '🏛️', 'Słynne budowle świata', 'Gdzie to stoi?', 'W jakim mieście jest {}?', null, 'wieża Eiffla=Paryż;Koloseum=Rzym;Big Ben=Londyn;Statua Wolności=Nowy Jork;Brama Brandenburska=Berlin;Sagrada Família=Barcelona;Akropol=Ateny;Krzywa Wieża=Piza;Most Karola=Praga;Kreml=Moskwa;Burdż Chalifa=Dubaj;pomnik Małej Syrenki=Kopenhaga;Pałac Kultury i Nauki=Warszawa;Hagia Sophia=Stambuł;Atomium=Bruksela');
  T('geo', '🇪🇺', 'Unia Europejska', 'Klasy 6–8', `
Ile gwiazd jest na fladze UE?|12|27|15|10
Hymnem UE jest…|Oda do radości|Mazurek Dąbrowskiego|Marsylianka|Cztery pory roku
Wspólna waluta wielu krajów UE to…|euro|dolar|frank|funt
Główna siedziba Komisji Europejskiej jest w…|Brukseli|Paryżu|Berlinie|Rzymie
Który kraj wyszedł z UE w 2020 roku?|Wielka Brytania|Norwegia|Szwajcaria|Grecja
Który kraj NIE należy do UE?|Norwegia|Szwecja|Hiszpania|Estonia
Dzień Europy obchodzimy…|9 maja|1 maja|3 maja|11 listopada
Kolor tła flagi UE to…|niebieski|zielony|biały|czerwony
Wspólna strefa bez kontroli na granicach to strefa…|Schengen|euro|Wersal|Nordycka
Posłów do Parlamentu Europejskiego…|wybierają obywatele|mianuje papież|losuje się|wyznacza ONZ
Ile krajów należy do UE (od 2020 roku)?|27|12|50|15
-Polska płaci w sklepach walutą euro od 2004 roku.`);

  // ==================== PRZYRODA I BIOLOGIA ====================
  T('bio', '🫀', 'Ciało człowieka', 'Klasy 4–7', `
Krew pompuje…|serce|wątroba|żołądek|mózg
Ile płuc ma człowiek?|2|1|3|4
Największy narząd człowieka to…|skóra|wątroba|serce|jelito
Tlen w krwi przenoszą…|czerwone krwinki|białe krwinki|płytki krwi|kości
Z bakteriami i wirusami walczą…|białe krwinki|czerwone krwinki|włosy|paznokcie
Krew z organizmu filtrują…|nerki|płuca|jelita|oczy
Ile zębów stałych ma dorosły człowiek (razem z ósemkami)?|32|20|28|36
Ile jest zębów mlecznych?|20|32|10|24
Trawienie pokarmu zaczyna się w…|jamie ustnej|żołądku|jelicie|wątrobie
Prawidłowa temperatura ciała to około…|36,6°C|30°C|40°C|33,3°C
Ciałem steruje…|mózg|serce|żołądek|szpik
Mięsień, który pomaga oddychać, to…|przepona|biceps|łydka|język
Naczynia, które prowadzą krew od serca, to…|tętnice|żyły|nerwy|ścięgna`);
  T('bio', '🦴', 'Szkielet i mięśnie', 'Klasy 4–7', `
Ile kości ma mniej więcej dorosły człowiek?|206|100|350|500
Najdłuższa kość człowieka to kość…|udowa|ramienna|piszczelowa|łokciowa
Mózg chroni…|czaszka|kręgosłup|mostek|miednica
Serce i płuca chronią…|żebra|kolana|obojczyki|łopatki
Miejsce połączenia kości to…|staw|mięsień|nerw|żyła
Najmniejsza kość znajduje się w…|uchu|palcu|nosie|stopie
Kręgosłup składa się z…|kręgów|żeber|chrząstek usznych|zębów
Mięśnie łączą się z kośćmi za pomocą…|ścięgien|nerwów|żył|włosów
Do mocnych kości potrzebny jest…|wapń|hel|złoto|neon
Witamina, która pomaga kościom i powstaje dzięki słońcu, to…|D|C|A|K
Mięsień, który pracuje całe życie bez przerwy, to…|serce|biceps|przepona jelitowa|mięsień łydki
Biceps zgina…|rękę w łokciu|nogę w kolanie|szyję|palce stóp
-Niemowlę ma mniej kości niż dorosły.`);
  T('bio', '👁️', 'Zmysły', 'Klasa 4', `
Ile podstawowych zmysłów wymienia się najczęściej?|5|3|4|10
Narządem wzroku jest…|oko|ucho|nos|język
Kolorowa część oka to…|tęczówka|źrenica|rogówka|powieka
Czarny otwór w środku oka to…|źrenica|tęczówka|soczewka|siatkówka
Smaki czujemy dzięki…|kubkom smakowym|zębom|wargom|migdałkom
Narząd równowagi znajduje się w…|uchu|oku|nosie|stopie
Receptory dotyku są w…|skórze|włosach|paznokciach|zębach
Który zmysł jest u psa dużo lepszy niż u człowieka?|węch|smak|rozróżnianie kolorów|dotyk
Nietoperze w ciemności posługują się…|echolokacją|węchem|latarką|wibrysami ogona
Krótkowidz źle widzi…|z daleka|z bliska|kolory|tylko w dzień
Błona, która drga w uchu, to błona…|bębenkowa|śluzowa|komórkowa|pławna
+Zbyt głośna muzyka może uszkodzić słuch.`);
  T('bio', '🔬', 'Komórka i mikroskop', 'Klasy 5–7', `
Najmniejsza część organizmu, która żyje, to…|komórka|atom|tkanka|narząd
Centrum sterowania komórki to…|jądro komórkowe|ściana|wakuola|cytozol
Zielony barwnik roślin to…|chlorofil|hemoglobina|melanina|karoten
Fotosynteza zachodzi w…|chloroplastach|mitochondriach|jądrze|rybosomach
„Elektrownie” komórki to…|mitochondria|wakuole|chloroplasty|jądra
Czego NIE ma komórka zwierzęca?|ściany komórkowej|jądra|mitochondriów|błony
Grupa podobnych komórek to…|tkanka|narząd|układ|organizm
Przyrząd do oglądania komórek to…|mikroskop|teleskop|peryskop|stetoskop
Organizm zbudowany z jednej komórki to…|pantofelek|mrówka|dżdżownica|meduza
Komórka bez jądra komórkowego to komórka…|bakterii|człowieka|rośliny|grzyba
Materiał genetyczny zapisany jest w…|DNA|H₂O|CO₂|ATP
~Ułóż od najmniejszego do największego:|komórka|tkanka|narząd|układ narządów`);
  T('bio', '🌻', 'Rośliny', 'Klasy 4–6', `
Wodę z gleby pobierają…|korzenie|kwiaty|liście|owoce
Proces, w którym roślina robi pokarm ze światła, to…|fotosynteza|oddychanie|parowanie|kiełkowanie
W czasie fotosyntezy rośliny wytwarzają…|tlen|azot|hel|dym
Do fotosyntezy roślina pobiera z powietrza…|dwutlenek węgla|tlen|azot|argon
Z zapylonego kwiatu powstaje…|owoc|korzeń|liść|łodyga
Drzewo, które zrzuca igły na zimę, to…|modrzew|sosna|świerk|jodła
Żołędzie to owoce…|dębu|buka|klonu|kasztanowca
Owoce klonu popularnie nazywamy…|noskami|żołędziami|szyszkami|kotkami
Drzewo o białej korze to…|brzoza|dąb|sosna|olcha
Sosna, świerk i jodła to drzewa…|iglaste|liściaste|owocowe|egzotyczne
Marchew, którą jemy, to…|korzeń|owoc|łodyga|kwiat
Ziemniak, który jemy, to…|bulwa|korzeń palowy|owoc|nasiono
Kaktusy magazynują wodę w…|łodydze|kolcach|kwiatach|owocach
Kwiaty zapylają m.in.…|pszczoły|pająki|dżdżownice|krety`);
  T('bio', '🐘', 'Ssaki', 'Klasy 4–6', `
Największe zwierzę na świecie to…|płetwal błękitny|słoń afrykański|żyrafa|rekin wielorybi
Najszybsze zwierzę lądowe to…|gepard|lew|antylopa|koń
Najwyższe zwierzę to…|żyrafa|słoń|struś|wielbłąd
Młode ssaków piją…|mleko|nektar|krew|rosę
Jedyny ssak, który naprawdę lata, to…|nietoperz|wiewiórka|lemur|gepard
Ssak, który składa jaja, to…|dziobak|kangur|delfin|jeż
Kangury noszą młode w…|torbie|pysku|gnieździe|norze
Tamy na rzekach budują…|bobry|wydry|lisy|szopy
Samica dzika to…|locha|klępa|łania|klacz
Młode konia to…|źrebię|cielę|jagnię|koźlę
Koala je głównie liście…|eukaliptusa|bambusa|dębu|palmy
Panda wielka je głównie…|bambus|eukaliptus|ryby|orzechy
Które zwierzę zapada w sen zimowy?|jeż|sarna|lis|zając
-Wieloryb jest rybą.`);
  T('bio', '🦉', 'Ptaki', 'Klasy 4–6', `
Największy ptak na świecie to…|struś|orzeł|pelikan|albatros
Najmniejszy ptak na świecie to…|koliber|wróbel|mysikrólik|sikora
Który ptak nie lata?|pingwin|jaskółka|bocian|kaczka
Kto podrzuca jaja do cudzych gniazd?|kukułka|sowa|dzięcioł|gołąb
Owady pod korą wykuwa…|dzięcioł|bocian|wróbel|kos
Które ptaki polują głównie nocą?|sowy|jaskółki|bociany|sikory
Bociany na zimę odlatują do…|Afryki|Grenlandii|Australii|Ameryki Północnej
Ciało ptaków pokrywają…|pióra|łuski|sierść|śluz
Najszybszy ptak (w locie nurkowym) to…|sokół wędrowny|orzeł bielik|jerzyk|struś
Ptak o czerwonym brzuchu, który zimą je jarzębinę, to…|gil|kruk|wrona|sroka
Ptak, który potrafi naśladować mowę, to…|papuga|pingwin|struś|gęś
Czym zimą najlepiej dokarmiać sikory?|niesolonym słonecznikiem|solonymi orzeszkami|chlebem|chipsami
+Wszystkie ptaki składają jaja.`);
  T('bio', '🐞', 'Owady i pająki', 'Klasy 4–6', `
Ile nóg mają owady?|6|8|4|10
Ile nóg mają pająki?|8|6|10|12
Miód robią…|pszczoły|osy|mrówki|motyle
Motyl przed przemianą jest…|gąsienicą|poczwarką ryby|kijanką|pisklęciem
Mrówki mieszkają w…|mrowisku|ulu|norze|gnieździe na drzewie
Najważniejsza w ulu jest…|królowa matka|robotnica|truteń|larwa
Który owad świeci w nocy?|świetlik|biedronka|konik polny|komar
Człowieka kłują tylko…|samice komarów|samce komarów|larwy komarów|wszystkie komary
Biedronki pomagają ogrodnikom, bo jedzą…|mszyce|marchew|pszczoły|liście róż
Ciało owada dzieli się na głowę, tułów i…|odwłok|ogon|brzuszek z nogami|kręgosłup
Kleszcz należy do…|pajęczaków|owadów|skorupiaków|gadów
Pająki łapią ofiary w…|sieci|ule|kokony motyli|norki kreta
~Ułóż etapy życia motyla:|jajo|gąsienica|poczwarka|motyl`);
  T('bio', '🐍', 'Gady i płazy', 'Klasy 5–6', `
Żaba należy do…|płazów|gadów|ryb|ssaków
Larwa żaby to…|kijanka|gąsienica|narybek|poczwarka
Jedyny jadowity wąż w Polsce to…|żmija zygzakowata|zaskroniec|gniewosz|pyton
Zaskrońca poznasz po…|żółtych plamach za głową|czerwonym ogonie|zygzaku na grzbiecie|rogach
Beznoga jaszczurka, często mylona z wężem, to…|padalec|traszka|zaskroniec|węgorz
Ciało gadów pokrywają…|łuski|pióra|włosy|śluz
Żółw, krokodyl i wąż to…|gady|płazy|ssaki|ryby
Jaszczurka w niebezpieczeństwie odrzuca…|ogon|nogę|głowę|łuski
Czarny płaz z żółtymi plamami to…|salamandra plamista|kumak|rzekotka|traszka
Polska żaba mieszkająca na drzewach to…|rzekotka|ropucha|żaba trawna|kumak
Zwierzę, które zmienia kolor skóry i ma długi język, to…|kameleon|krokodyl|żółw|padalec
Płazy oddychają płucami i przez…|skórę|łuski|uszy|ogon
Największy żyjący gad to krokodyl…|różańcowy|nilowy|karłowaty|amerykański`);
  T('bio', '🐟', 'Ryby i życie w wodzie', 'Klasy 5–6', `
Ryby oddychają…|skrzelami|płucami|skórą|uszami
Największa ryba świata to…|rekin wielorybi|płetwal błękitny|sum|żarłacz biały
Ile ramion ma ośmiornica?|8|10|6|12
Delfin to…|ssak|ryba|płaz|gad
Zwierzę, które ma pięć ramion (najczęściej) i żyje na dnie morza, to…|rozgwiazda|meduza|krab|jeżowiec
Tata, który nosi jaja w torbie, to…|konik morski|rekin|sum|karp
Perły powstają w…|małżach|krabach|rybach|koralowcach
Ryba, którą Polacy często jedzą w Wigilię, to…|karp|rekin|piranja|tuńczyk
Rafę tworzą…|koralowce|raki|glony wodne|ślimaki
Jaja ryb to…|ikra|skrzek|mlecz|larwy
Krab i rak to…|skorupiaki|owady|ryby|mięczaki
Ciało ryby w wodzie pomaga utrzymać pęcherz…|pławny|żółciowy|moczowy|powietrzny płucny
+Meduzy nie mają kości.`);
  T('bio', '🍄', 'Grzyby i las', 'Klasy 4–6', `
Czerwony grzyb z białymi kropkami to…|muchomor czerwony|borowik|kurka|maślak
Najbardziej trujący grzyb w Polsce to…|muchomor sromotnikowy|podgrzybek|kania|rydz
Borowik szlachetny to inaczej…|prawdziwek|koźlarz|gąska|opieńka
Żółty grzyb w kształcie lejka to…|kurka|rydz|pieczarka|maślak
Porost składa się z grzyba i…|glonu|mchu|bakterii chorobotwórczej|owada
Drożdży używa się do pieczenia…|chleba|ryby|mięsa|jajek
Najniższa warstwa lasu to…|ściółka|runo|podszyt|korony drzew
Jagody, mchy i paprocie rosną w…|runie leśnym|koronach drzew|podszycie|ściółce wodnej
Czego NIE wolno robić w lesie?|rozpalać ogniska poza wyznaczonym miejscem|spacerować|słuchać ptaków|robić zdjęć
Grzyby NIE potrafią…|przeprowadzać fotosyntezy|rosnąć|rozmnażać się|pobierać pokarmu
Opiekun lasu to…|leśniczy|rolnik|weterynarz|meteorolog
Jeśli nie znasz grzyba, to…|nie zbierasz go|próbujesz na surowo|gotujesz go|dajesz go psu
~Ułóż warstwy lasu od dołu:|ściółka|runo|podszyt|korony drzew`);
  T('bio', '🦖', 'Dinozaury', 'Dla fanów prehistorii', `
Słowo „dinozaur” znaczy…|straszny jaszczur|wielki smok|stary ptak|zły potwór
Tyranozaur był…|mięsożerny|roślinożerny|wszystkożerny|rybą
Dinozaur z trzema rogami to…|triceratops|stegozaur|diplodok|welociraptor
Dinozaur z płytami na grzbiecie to…|stegozaur|triceratops|tyranozaur|brachiozaur
Potomkami dinozaurów są…|ptaki|ssaki|ryby|płazy
Dinozaury wyginęły około … milionów lat temu.|66|6|250|1
Najczęściej podawana przyczyna wyginięcia dinozaurów to…|uderzenie planetoidy|polowania ludzi|brak drzew|choroba ptaków
Skamieniałości bada…|paleontolog|astronom|kardiolog|meteorolog
Diplodok miał bardzo długą…|szyję i ogon|przednią łapę|sierść|trąbę
Dinozaury żyły w erze…|mezozoicznej|kenozoicznej|paleozoicznej|współczesnej
Pteranodon to latający…|gad, ale nie dinozaur|ptak|ssak|owad
~Ułóż okresy od najstarszego:|trias|jura|kreda
-Ludzie polowali na dinozaury.`);
  T('bio', '♻️', 'Ekologia i ochrona przyrody', 'Klasy 4–7', `
Do niebieskiego pojemnika wrzucamy…|papier|szkło|plastik|bioodpady
Do żółtego pojemnika wrzucamy…|plastik i metal|papier|szkło|resztki jedzenia
Do zielonego pojemnika wrzucamy…|szkło|papier|plastik|baterie
Do brązowego pojemnika wrzucamy…|bioodpady|szkło|papier|metal
Zużyte baterie oddajemy do…|specjalnego pojemnika|kosza na papier|toalety|kosza na szkło
Odnawialne źródło energii to…|wiatr|węgiel|ropa|gaz ziemny
Gaz, który najbardziej przyczynia się do ocieplenia klimatu przez działania ludzi, to…|dwutlenek węgla|tlen|azot|hel
Warstwa chroniąca Ziemię przed promieniowaniem UV to warstwa…|ozonowa|chmur|azotowa|lodowa
Smog to…|zanieczyszczone powietrze|czysta mgła|rodzaj chmury deszczowej|wiatr
Dzień Ziemi obchodzimy…|22 kwietnia|1 czerwca|21 marca|5 grudnia
Łańcuch pokarmowy zaczyna się od…|roślin|drapieżników|grzybów|ludzi
Zwierzę, które je tylko rośliny, to…|roślinożerca|drapieżnik|padlinożerca|pasożyt
~Ułóż łańcuch pokarmowy:|trawa|konik polny|żaba|bocian`);
  T('bio', '🧬', 'Genetyka i dziedziczenie', 'Klasa 8', `
Ile chromosomów ma zwykła komórka człowieka?|46|23|48|12
Ile chromosomów ma komórka jajowa?|23|46|22|2
Płeć męską u człowieka określają chromosomy…|XY|XX|YY|XO
Cząsteczka DNA ma kształt…|podwójnej helisy|kuli|sześcianu|pierścienia
Z czym w DNA łączy się adenina?|z tyminą|z cytozyną|z guaniną|z uracylem
Z czym w DNA łączy się guanina?|z cytozyną|z adeniną|z tyminą|z uracylem
Za ojca genetyki uważa się…|Grzegorza Mendla|Karola Darwina|Ludwika Pasteura|Roberta Kocha
Mendel prowadził badania na…|grochu|myszach|różach|pszenicy
Cechę, która „wygrywa”, nazywamy…|dominującą|recesywną|nabytą|ukrytą
Nagła zmiana w materiale genetycznym to…|mutacja|mitoza|replikacja|ewolucja
Teorię ewolucji opisał…|Karol Darwin|Grzegorz Mendel|Isaac Newton|Alexander Fleming
Bliźnięta jednojajowe mają DNA…|prawie takie samo|zupełnie inne|odwrotne|w połowie takie samo
Odcinek DNA z informacją o cesze to…|gen|atom|białko|enzym`);
  T('bio', '🦠', 'Zdrowie, bakterie i wirusy', 'Klasy 4–8', `
Antybiotyki działają na…|bakterie|wirusy|alergie|złamania
Grypę wywołuje…|wirus|bakteria|grzyb|zimno
Przed chorobami zakaźnymi chronią…|szczepienia|chipsy|długie spanie w dzień|okulary
Ręce najlepiej myć wodą z mydłem przez około…|30 sekund|3 sekundy|10 minut|1 sekundę
Bakterie w jogurcie są dla nas…|pożyteczne|trujące|niewidzialnymi owadami|wirusami
Gdzie jest dużo witaminy C?|w papryce i czarnej porzeczce|w chlebie|w oleju|w soli
Chorobę zwaną szkorbutem wywołuje brak witaminy…|C|A|B12|K
Zęby myjemy co najmniej…|2 razy dziennie|raz w tygodniu|raz na 2 dni|5 razy dziennie
Boreliozę mogą przenosić…|kleszcze|komary|muchy|mrówki
Dzieci w wieku szkolnym powinny spać około…|9–11 godzin|5 godzin|14 godzin|3 godzin
Najlepszym napojem na co dzień jest…|woda|cola|napój energetyczny|syrop
+Napoje energetyczne w Polsce nie mogą być sprzedawane osobom poniżej 18 lat.
-Antybiotyk warto wziąć na każdy katar.`);
  P('bio', '🐣', 'Zwierzęta i ich młode', 'Klasy 1–4', 'Młode zwierzęcia {} to…', null, 'krowa=cielę;koń=źrebię;owca=jagnię;koza=koźlę;pies=szczenię;kot=kocię;świnia=prosię;kura=kurczę;kaczka=kaczątko;gęś=gąska;żaba=kijanka;dzik=warchlak'.replace(/(^|;)(\S+?)=/g, (m, a, b) => a + '„' + b + '”='));

  // ==================== CHEMIA ====================
  P('che', '🧪', 'Pierwiastki chemiczne: symbole 1', 'Klasa 7', 'Symbol {} to…', 'Symbol {} oznacza…', 'wodoru=H;tlenu=O;węgla=C;azotu=N;żelaza=Fe;złota=Au;srebra=Ag;miedzi=Cu;sodu=Na;wapnia=Ca;helu=He;siarki=S;chloru=Cl;magnezu=Mg');
  P('che', '⚗️', 'Pierwiastki chemiczne: symbole 2', 'Klasy 7–8', 'Symbol {} to…', 'Symbol {} oznacza…', 'potasu=K;glinu=Al;krzemu=Si;fosforu=P;cynku=Zn;ołowiu=Pb;rtęci=Hg;cyny=Sn;jodu=I;bromu=Br;fluoru=F;neonu=Ne;argonu=Ar;litu=Li;niklu=Ni;platyny=Pt;uranu=U;manganu=Mn');
  P('che', '🔢', 'Liczby atomowe', 'Pierwsze 18 pierwiastków', 'Jaką liczbę atomową ma {}?', 'Który pierwiastek ma liczbę atomową {}?', 'wodór=1;hel=2;lit=3;beryl=4;bor=5;węgiel=6;azot=7;tlen=8;fluor=9;neon=10;sód=11;magnez=12;glin=13;krzem=14;fosfor=15;siarka=16;chlor=17;argon=18');
  P('che', '🧂', 'Wzory związków chemicznych', 'Klasy 7–8', 'Wzór substancji „{}” to…', 'Wzór {} ma…', 'woda=H₂O;dwutlenek węgla=CO₂;tlenek węgla, czyli czad=CO;sól kuchenna=NaCl;kwas solny=HCl;kwas siarkowy(VI)=H₂SO₄;amoniak=NH₃;metan=CH₄;ozon=O₃;kwas azotowy(V)=HNO₃;wodorotlenek sodu=NaOH;węglan wapnia=CaCO₃;tlenek wapnia=CaO;glukoza=C₆H₁₂O₆;etanol=C₂H₅OH');
  T('che', '📊', 'Układ okresowy', 'Klasa 7', `
Układ okresowy stworzył…|Dmitrij Mendelejew|Maria Skłodowska-Curie|Ernest Rutherford|Alfred Nobel
Pionowe kolumny w układzie okresowym to…|grupy|okresy|rzędy|bloki masowe
Poziome rzędy w układzie okresowym to…|okresy|grupy|kolumny|serie
Pierwszy pierwiastek w układzie okresowym to…|wodór|hel|tlen|lit
Hel, neon i argon to…|gazy szlachetne|metale|fluorowce|kwasy
Fluor, chlor, brom i jod to…|fluorowce|litowce|gazy szlachetne|metale ciężkie
Jedyny metal ciekły w temperaturze pokojowej to…|rtęć|żelazo|ołów|sód
Liczba atomowa to liczba…|protonów|neutronów|cząsteczek|wszystkich jąder
Ile grup ma układ okresowy?|18|7|8|12
Polon został nazwany na cześć…|Polski|Pluta|polonu morskiego|pola
Który pierwiastek jest niemetalem?|siarka|miedź|cynk|magnez
Który pierwiastek jest metalem?|wapń|tlen|azot|chlor
Pierwiastek, którego jest najwięcej we Wszechświecie, to…|wodór|tlen|żelazo|węgiel`);
  T('che', '⚛️', 'Budowa atomu', 'Klasa 7', `
W jądrze atomu są protony i…|neutrony|elektrony|jony|cząsteczki
Wokół jądra krążą…|elektrony|protony|neutrony|kwarki
Ładunek dodatni ma…|proton|elektron|neutron|cały atom obojętny
Ładunek ujemny ma…|elektron|proton|neutron|jądro
Neutron ma ładunek…|zerowy|dodatni|ujemny|podwójny
W obojętnym atomie liczba protonów równa się liczbie…|elektronów|neutronów|powłok|jonów
Suma protonów i neutronów to liczba…|masowa|atomowa|grupowa|elektronów
Atomy tego samego pierwiastka o różnej liczbie neutronów to…|izotopy|jony|cząsteczki|stopy
Atom, który oddał lub przyjął elektrony, to…|jon|izotop|neutron|proton
Jon dodatni to…|kation|anion|neutron|foton
Jon ujemny to…|anion|kation|proton|izotop
Wiązanie powstałe przez wspólne pary elektronowe to wiązanie…|kowalencyjne|jonowe|magnetyczne|grawitacyjne
Atom węgla ma 6 protonów i 6 neutronów. Jego liczba masowa to…|12|6|18|36`);
  T('che', '🍋', 'Kwasy i zasady', 'Klasa 8', `
Substancja o pH 7 jest…|obojętna|kwasowa|zasadowa|trująca
Kwasy mają pH…|mniejsze niż 7|większe niż 7|równe 7|równe 14
Uniwersalny papierek wskaźnikowy w kwasie robi się…|czerwony|niebieski|zielony|czarny
Uniwersalny papierek wskaźnikowy w zasadzie robi się…|niebieski|czerwony|żółty|biały
W cytrynie jest kwas…|cytrynowy|solny|siarkowy|azotowy
W occie jest kwas…|octowy|mlekowy|cytrynowy|solny
W żołądku człowieka jest kwas…|solny|siarkowy|octowy|azotowy
Reakcja kwasu z zasadą to…|zobojętnianie|spalanie|fermentacja|korozja
W reakcji kwasu z zasadą powstaje sól i…|woda|tlen|wodór|metal
Fenoloftaleina w zasadzie barwi się na…|malinowo|zielono|żółto|czarno
Zasadowe pH ma…|mydło|cytryna|ocet|cola
Kwaśne deszcze powodują m.in. tlenki…|siarki i azotu|żelaza|wapnia|wodoru
Rozcieńczając kwas, zawsze wlewamy…|kwas do wody|wodę do kwasu|obie naraz|kwas do oleju`);
  T('che', '💨', 'Powietrze, woda i mieszaniny', 'Klasa 7', `
Najwięcej w powietrzu jest…|azotu|tlenu|dwutlenku węgla|argonu
Tlenu w powietrzu jest około…|21%|78%|50%|1%
Gaz potrzebny do spalania to…|tlen|azot|hel|argon
Rdza powstaje na…|żelazie|złocie|szkle|plastiku
Woda to związek wodoru i…|tlenu|azotu|węgla|helu
Sól od wody oddzielisz przez…|odparowanie wody|sączenie|użycie magnesu|przesianie
Opiłki żelaza od piasku oddzielisz…|magnesem|sitkiem do herbaty|wodą z mydłem|termometrem
Piasek od wody oddzielisz przez…|sączenie|magnes|mieszanie|zamrożenie soli
Herbata z cukrem to mieszanina…|jednorodna|niejednorodna|metali|gazów
Woda z olejem to mieszanina…|niejednorodna|jednorodna|szlachetna|stała
Dwutlenek węgla powoduje, że woda wapienna…|mętnieje|wybucha|robi się czerwona|zamarza
Gaz, którym napełnia się lekkie balony, to…|hel|tlen|azot|argon
Stop miedzi i cyny to…|brąz|mosiądz|stal|żeliwo
Stal to stop żelaza z…|węglem|złotem|cyną|helem`);

  // ==================== FIZYKA I KOSMOS ====================
  P('fiz', '📏', 'Jednostki w fizyce', 'Klasy 7–8', 'W jakiej jednostce mierzymy {}?', 'Co mierzymy w jednostce „{}”?', 'siłę=niuton;energię=dżul;moc=wat;napięcie elektryczne=wolt;natężenie prądu=amper;opór elektryczny=om;ciśnienie=paskal;częstotliwość=herc;masę=kilogram;długość=metr;czas=sekunda;temperaturę w układzie SI=kelwin');
  T('fiz', '🍎', 'Siły i ruch', 'Klasa 7', `
Siła, która przyciąga nas do Ziemi, to…|grawitacja|tarcie|magnetyzm|wypór
Prawo grawitacji opisał…|Isaac Newton|Albert Einstein|Archimedes|Galileusz
Siła, która hamuje ruch przy stykaniu się powierzchni, to…|tarcie|grawitacja|sprężystość|wypór
Siła, która sprawia, że statek pływa, to siła…|wyporu|tarcia|magnetyczna|odśrodkowa
Kto według opowieści krzyknął „Eureka!” w wannie?|Archimedes|Newton|Einstein|Pitagoras
Prędkość to droga podzielona przez…|czas|masę|siłę|energię
Siłę mierzymy…|siłomierzem|termometrem|wagą łazienkową w metrach|barometrem
Ruch ze stałą prędkością po linii prostej to ruch…|jednostajny prostoliniowy|przyspieszony|opóźniony|drgający
1 m/s to ile km/h?|3,6|1|10|36
Każdej akcji towarzyszy…|reakcja|energia|ciepło|masa
Nożyce, huśtawka i łom to przykłady…|dźwigni|równi pochyłej|bloczka|śruby
Przyspieszenie na Ziemi przy spadaniu to około…|10 m/s²|1 m/s²|100 m/s²|3 m/s²
+W próżni piórko i kamień spadają tak samo szybko.`);
  T('fiz', '🔋', 'Energia i ciepło', 'Klasa 7', `
Energia ciała w ruchu to energia…|kinetyczna|potencjalna|jądrowa|chemiczna
Energia ciała podniesionego nad ziemię to energia…|potencjalna|kinetyczna|świetlna|elektryczna
Woda wrze (na poziomie morza) w temperaturze…|100°C|90°C|120°C|0°C
Zamiana cieczy w gaz to…|parowanie|topnienie|skraplanie|krzepnięcie
Zamiana gazu w ciecz to…|skraplanie|parowanie|sublimacja|topnienie
Zamiana ciała stałego w ciecz to…|topnienie|krzepnięcie|resublimacja|wrzenie
Przejście ze stanu stałego od razu w gaz to…|sublimacja|topnienie|skraplanie|krzepnięcie
Dobry przewodnik ciepła to…|miedź|drewno|styropian|wełna
Dobry izolator ciepła to…|styropian|aluminium|srebro|miedź
Zero bezwzględne to około…|-273°C|0°C|-100°C|-32°C
Energia nie ginie, tylko się…|zmienia w inną|kończy|podwaja|mnoży
Moc to praca podzielona przez…|czas|masę|drogę|siłę
-Lód tonie w wodzie.`);
  T('fiz', '⚡', 'Prąd i magnesy', 'Klasy 4–8', `
Napięcie w gniazdku w Polsce to…|230 V|12 V|1,5 V|1000 V
Zwykła bateria „paluszek” AA ma napięcie…|1,5 V|9 V|230 V|12 V
Prąd dobrze przewodzi…|miedź|guma|drewno|szkło
Prądu NIE przewodzi…|guma|żelazo|aluminium|srebro
Urządzenie, które otwiera i zamyka obwód, to…|wyłącznik|żarówka|bateria|opornik
Prawo Ohma łączy napięcie, natężenie i…|opór|masę|czas|temperaturę
Bieguny magnesu to…|północny i południowy|wschodni i zachodni|górny i dolny|plus i minus
Takie same bieguny magnesu…|odpychają się|przyciągają się|nie działają na siebie|topią się
Magnes przyciąga…|żelazo|drewno|złoto|plastik
Piorun to…|wyładowanie elektryczne|spadająca gwiazda|płonąca chmura|odbite światło
Urządzenie, które zamienia ruch w prąd, to…|prądnica|silnik|grzejnik|dzwonek
Żarówki w domu łączy się zwykle…|równolegle|szeregowo|po przekątnej|magnetycznie
Balon potarty o włosy przyciąga papierki, bo jest…|naelektryzowany|namagnesowany|ciepły|lepki`);
  T('fiz', '🌈', 'Światło i dźwięk', 'Klasy 4–8', `
Prędkość światła w próżni to około…|300 000 km/s|300 km/s|340 m/s|1000 km/h
Dźwięk w powietrzu biegnie z prędkością około…|340 m/s|300 000 km/s|34 m/s|3000 m/s
Dźwięk NIE rozchodzi się w…|próżni|wodzie|powietrzu|stali
Odbity dźwięk to…|echo|szum|cień|rezonans
Białe światło rozszczepia…|pryzmat|lustro|szyba okienna|cegła
Kolory podstawowe światła to czerwony, zielony i…|niebieski|żółty|biały|fioletowy
Soczewka, która zbiera światło, to soczewka…|skupiająca|rozpraszająca|płaska|lustrzana
Głośność dźwięku podajemy w…|decybelach|watach|metrach|hercach
Drgania, których człowiek nie słyszy, bo są za wysokie, to…|ultradźwięki|infradźwięki|echo|bas
Miejsce, do którego nie dociera światło, bo zasłania je przedmiot, to…|cień|odbicie|widmo|blask
Światło ze Słońca biegnie do Ziemi około…|8 minut|1 sekundę|8 godzin|rok
Im szybsze drgania, tym dźwięk jest…|wyższy|niższy|cichszy|wolniejszy
~Ułóż kolory tęczy od góry:|czerwony|żółty|zielony|fioletowy`);
  T('fiz', '🪐', 'Układ Słoneczny', 'Klasy 4–8', `
Ile planet ma Układ Słoneczny?|8|9|7|10
Najbliżej Słońca krąży…|Merkury|Wenus|Mars|Ziemia
Czerwoną planetą nazywamy…|Marsa|Jowisza|Wenus|Saturna
Największe, dobrze widoczne pierścienie ma…|Saturn|Mars|Wenus|Merkury
Najgorętsza planeta to…|Wenus|Merkury|Mars|Jowisz
Najdalsza planeta od Słońca to…|Neptun|Uran|Saturn|Jowisz
Planetą karłowatą od 2006 roku jest…|Pluton|Merkury|Uran|Mars
Wielka Czerwona Plama to burza na…|Jowiszu|Marsie|Saturnie|Wenus
Naturalnym satelitą Ziemi jest…|Księżyc|Słońce|Fobos|Tytan
Między Marsem i Jowiszem leży pas…|planetoid|komet|gwiazd|mgławic
Słońce to…|gwiazda|planeta|kometa|księżyc
Która planeta obraca się „na leżąco”?|Uran|Mars|Ziemia|Merkury
~Ułóż planety od najbliższej Słońcu:|Mars|Jowisz|Saturn|Uran`);
  T('fiz', '🚀', 'Podbój kosmosu', 'Dla przyszłych astronautów', `
Pierwszy człowiek w kosmosie to…|Jurij Gagarin|Neil Armstrong|Buzz Aldrin|John Glenn
Pierwszy Polak w kosmosie to…|Mirosław Hermaszewski|Sławosz Uznański-Wiśniewski|Jan Heweliusz|Mikołaj Kopernik
Drugi Polak w kosmosie (2025) to…|Sławosz Uznański-Wiśniewski|Mirosław Hermaszewski|Zenon Jankowski|Adam Małysz
Pierwszy człowiek stanął na Księżycu w roku…|1969|1957|1986|2001
Misja, która wylądowała z ludźmi na Księżycu jako pierwsza, to…|Apollo 11|Apollo 13|Sojuz 30|Wostok 1
Pierwszy sztuczny satelita to…|Sputnik 1|Hubble|Voyager 1|Apollo 11
Pierwszym psem na orbicie była…|Łajka|Szarik|Lassie|Azor
Pierwsza kobieta w kosmosie to…|Walentina Tierieszkowa|Sally Ride|Maria Curie|Amelia Earhart
Skrót ISS oznacza…|Międzynarodową Stację Kosmiczną|amerykańską rakietę|teleskop|łazik marsjański
Amerykańska agencja kosmiczna to…|NASA|ESA|FBI|NATO
Nasza galaktyka to…|Droga Mleczna|Andromeda|Wielki Wóz|Orion
Rok świetlny to miara…|odległości|czasu|jasności|masy
Kto „wstrzymał Słońce, ruszył Ziemię”?|Mikołaj Kopernik|Galileusz|Isaac Newton|Johannes Kepler
Wielki Wóz to część gwiazdozbioru…|Wielkiej Niedźwiedzicy|Małego Psa|Oriona|Lwa`);

  // ==================== JĘZYK POLSKI ====================
  T('pol', '🅰️', 'Części mowy', 'Klasy 4–6', `
Wyraz „dom” to…|rzeczownik|czasownik|przymiotnik|przysłówek
Wyraz „biegać” to…|czasownik|rzeczownik|przymiotnik|liczebnik
Wyraz „zielony” to…|przymiotnik|rzeczownik|czasownik|zaimek
Wyraz „szybko” to…|przysłówek|przymiotnik|czasownik|spójnik
Wyraz „pięć” to…|liczebnik|rzeczownik|przysłówek|przyimek
Wyraz „ona” to…|zaimek|rzeczownik|spójnik|partykuła
Wyraz „pod” to…|przyimek|spójnik|zaimek|przysłówek
Wyraz „ponieważ” to…|spójnik|przyimek|czasownik|wykrzyknik
Wyraz „ach” to…|wykrzyknik|partykuła|przysłówek|zaimek
Na pytania „kto? co?” odpowiada…|rzeczownik|przymiotnik|przysłówek|czasownik
Na pytanie „jaki?” odpowiada…|przymiotnik|przysłówek|rzeczownik|liczebnik
Rzeczownik odmienia się przez przypadki i…|liczby|osoby|czasy|stopnie
Czasownik odmienia się przez osoby, liczby i…|czasy|przypadki|stopnie|alfabet
Wyraz „radość” to…|rzeczownik|przymiotnik|czasownik|przysłówek`);
  P('pol', '❓', 'Przypadki i ich pytania', 'Klasy 4–6', 'Na jakie pytania odpowiada {}?', 'Który przypadek odpowiada na pytania: {}', 'mianownik=kto? co?;dopełniacz=kogo? czego? (nie ma);celownik=komu? czemu? (się przyglądam);biernik=kogo? co? (widzę);narzędnik=z kim? z czym? (idę);miejscownik=o kim? o czym? (mówię);wołacz=o! (zwrot do kogoś)');
  T('pol', '🧱', 'Części zdania', 'Klasy 4–7', `
Czasownik w formie osobowej to w zdaniu najczęściej…|orzeczenie|podmiot|przydawka|okolicznik
Na pytania „kto? co?” w zdaniu odpowiada…|podmiot|orzeczenie|dopełnienie|okolicznik
„Pies szczeka.” Podmiot to…|pies|szczeka|cała wypowiedź|brak podmiotu
„Ala czyta książkę.” Orzeczenie to…|czyta|Ala|książkę|Ala czyta
„Ala czyta książkę.” „Książkę” to…|dopełnienie|podmiot|przydawka|orzeczenie
„Mały kot śpi.” „Mały” to…|przydawka|podmiot|okolicznik|dopełnienie
„Wczoraj padało.” „Wczoraj” to…|okolicznik czasu|podmiot|przydawka|dopełnienie
„Mieszkam w lesie.” „W lesie” to…|okolicznik miejsca|przydawka|podmiot|orzeczenie
Wypowiedzenie bez orzeczenia to…|równoważnik zdania|zdanie złożone|zdanie pojedyncze|akapit
Zdanie z dwoma orzeczeniami to zdanie…|złożone|pojedyncze|nierozwinięte|puste
Zdanie „Zamknij drzwi!” jest…|rozkazujące|pytające|oznajmujące|złożone
Zdanie tylko z podmiotem i orzeczeniem jest…|nierozwinięte|rozwinięte|złożone|podrzędne`);
  T('pol', '✍️', 'Ortografia: ó czy u', 'Klasy 2–6', `
Która pisownia jest poprawna?|góra|gura|gòra|guora
Wybierz poprawny zapis:|ogórek|ogurek|ogurrek|ogòrek
Wybierz poprawny zapis nazwy ptaka:|wróbel|wrubel|wróbell|wrubell
Wybierz poprawny zapis:|kłótnia|kłutnia|kłótnja|kłutnja
Który wyraz zapisano poprawnie?|chmura|chmóra|hmura|hmóra
Który zapis jest dobry?|kuzyn|kózyn|kusyn|kózyń
Co nosisz na nogach?|obuwie|obówie|obuwje|obówje
Zakończenie „-uje” piszemy przez…|u zwykłe|ó|raz tak, raz tak|o
Wybierz poprawny zapis:|żółw|żułw|rzółw|rzułw
Wybierz poprawny zapis:|jaskółka|jaskułka|jazkółka|jaskulka
Wybierz poprawny zapis:|skuwka|skówka|skufka|skófka
Wybierz poprawny zapis:|zasuwa|zasówa|zasówwa|zazuwa
Wybierz poprawny zapis:|córka|curka|córrka|currka
Wybierz poprawny zapis:|podróż|podruż|podrórz|podrurz
Na początku wyrazu „ó” jest tylko w wyrazach takich jak…|ósmy, ósemka, ów|ówaga, ódział|óczeń, óśmiech|óbranie, ólica`);
  T('pol', '📝', 'Ortografia: rz czy ż', 'Klasy 2–6', `
Wybierz poprawny zapis:|rzeka|żeka|rzéka|żekka
Wybierz poprawny zapis:|morze (Bałtyckie)|może (Bałtyckie)|morże (Bałtyckie)|możrze (Bałtyckie)
„Może” w zdaniu „Może przyjdę” piszemy przez…|ż|rz|sz|z
Wybierz poprawny zapis:|przyjaciel|pżyjaciel|pszyjaciel|przjaciel
Wybierz poprawny wyjątek:|kształt|krztałt|kżtałt|krzształt
Wybierz poprawny wyjątek:|pszenica|przenica|pżenica|przszenica
Wybierz poprawny zapis:|żaba|rzaba|żabba|szaba
Wybierz poprawny zapis:|jarzębina|jażębina|jaszębina|jarzembina
Wybierz poprawny zapis:|warzywo|ważywo|waszywo|ważywko
Wybierz poprawny zapis:|kalendarz|kalendaż|kalendasz|kalędarz
Wybierz poprawny zapis:|grzyb|gżyb|gszyb|grzyp
Wybierz poprawny zapis:|wstążka|wstąrzka|wstąszka|wstonżka
Wybierz poprawny zapis:|księżyc|księrzyc|ksienżyc|księszyc
„Rz” wymienia się na…|r|g|z|dz
Wybierz poprawny zapis:|bukszpan|bukrzpan|bukżpan|bókszpan`);
  T('pol', '🖊️', 'Ortografia: ch czy h', 'Klasy 2–6', `
Wybierz poprawny zapis:|chleb|hleb|chlep|hlep
Wybierz poprawny zapis:|herbata|cherbata|herbatta|cherbatta
Wybierz poprawny zapis:|huśtawka|chuśtawka|hóśtawka|chóśtawka
Wybierz poprawny zapis:|historia|chistoria|historja|chistorja
Wybierz poprawny zapis:|bohater|bochater|bohatter|bochatter
Wybierz poprawny zapis:|chrabąszcz|hrabąszcz|chrabonszcz|hrabonszcz
Wybierz poprawny zapis:|hałas|chałas|hałaz|chałaz
Wybierz poprawny zapis:|kuchnia|kuhnia|kóchnia|kuchnja
Wybierz poprawny zapis:|hamulec|chamulec|hamólec|chamólec
Wybierz poprawny zapis:|wahadło|wachadło|wahatło|wachatło
Wybierz poprawny zapis:|chory|hory|chorry|hóry
Wybierz poprawny zapis:|huragan|churagan|hóragan|churagam
„Ch” piszemy na końcu wyrazów, np.…|dach|dah|dachh|daħ
Wyjątek: na końcu „h” ma wyraz…|druh|duh|groh|meh`);
  T('pol', '🔗', 'Pisownia „nie” i wielka litera', 'Klasy 4–8', `
Wybierz poprawny zapis:|nie wiem|niewiem|nie-wiem|Nie Wiem
Wybierz poprawny zapis:|nieładny|nie ładny|nie-ładny|nie Ładny
Wybierz poprawny zapis:|nieprzyjaciel|nie przyjaciel|nie-przyjaciel|niep rzyjaciel
„Nie” z czasownikami piszemy zwykle…|osobno|razem|z łącznikiem|wielką literą
Wybierz poprawny zapis:|na pewno|napewno|na-pewno|nap ewno
Wybierz poprawny zapis:|naprawdę|na prawdę (mówię)|na-prawdę|naprawde
Wybierz poprawny zapis:|w ogóle|wogóle|w ogule|wogule
Wybierz poprawny zapis:|Boże Narodzenie|boże narodzenie|Boże narodzenie|boże Narodzenie
Wybierz poprawny zapis mieszkańca miasta (zasady od 2026 roku):|Warszawianin|warszawianin|WArszawianin|warszawianim
Wybierz poprawny zapis mieszkańca kraju:|Polak|polak|POlak|polAk
Nazwy dni tygodnia piszemy…|małą literą|wielką literą|drukowanymi|z łącznikiem
Wybierz poprawny zapis:|z powrotem|spowrotem|zpowrotem|s powrotem
Wybierz poprawny zapis:|poszłam|poszedłam|poszłem|poszłom
Chłopiec powie:|poszedłem|poszłem|poszłam|poszedłam`);
  T('pol', '🎭', 'Środki stylistyczne', 'Klasy 5–8', `
„Biały jak śnieg” to…|porównanie|metafora|epitet|rym
„Złote serce” w znaczeniu dobroci to…|metafora|porównanie|onomatopeja|refren
„Szumiący las”: wyraz „szumiący” to…|epitet|porównanie|apostrofa|puenta
„Bzyczy, stuka, chlupie” to wyrazy…|dźwiękonaśladowcze|zdrobniałe|obce|złożone
„Wiatr śpiewał nam piosenkę” to…|uosobienie (personifikacja)|porównanie|pytanie retoryczne|epitet
„Litwo! Ojczyzno moja!” to…|apostrofa|porównanie|onomatopeja|hiperbola
Pytanie, na które nie czekamy na odpowiedź, to pytanie…|retoryczne|szczegółowe|zamknięte|sprawdzające
Celowe powtórzenie na początku wersów to…|anafora|epitet|rym|archaizm
Wielka przesada, np. „czekam sto lat”, to…|hiperbola|metafora|ironia losu|epitet
Jedna linijka wiersza to…|wers|strofa|refren|akapit
Grupa wersów w wierszu to…|strofa|rozdział|scena|akt
Osoba, która mówi w wierszu, to…|podmiot liryczny|narrator|autor okładki|reżyser
Osoba, która opowiada w powieści, to…|narrator|podmiot liryczny|bohater poboczny|wydawca`);
  P('pol', '📚', 'Kto to napisał?', 'Lektury i ich autorzy', 'Kto napisał „{}”?', null, 'Pan Tadeusz=Adam Mickiewicz;Balladyna=Juliusz Słowacki;Zemsta=Aleksander Fredro;W pustyni i w puszczy=Henryk Sienkiewicz;Krzyżacy=Henryk Sienkiewicz;Mały Książę=Antoine de Saint-Exupéry;Opowieść wigilijna=Charles Dickens;Akademia pana Kleksa=Jan Brzechwa;Lokomotywa=Julian Tuwim;Kamienie na szaniec=Aleksander Kamiński;Hobbit=J.R.R. Tolkien;Opowieści z Narnii=C.S. Lewis;Ania z Zielonego Wzgórza=Lucy Maud Montgomery;Harry Potter=J.K. Rowling;Katarynka=Bolesław Prus;Dzieci z Bullerbyn=Astrid Lindgren;Syzyfowe prace=Stefan Żeromski;Treny=Jan Kochanowski;Romeo i Julia=William Shakespeare');
  T('pol', '🏇', 'Pan Tadeusz', 'Klasy 7–8', `
„Pan Tadeusz” zaczyna się od słów…|Litwo! Ojczyzno moja!|Dawno, dawno temu|Był sobie król|Polsko, kraju mój
Gdzie toczy się akcja?|w Soplicowie|w Krakowie|w Warszawie|w Paryżu
Pod habitem księdza Robaka ukrywa się…|Jacek Soplica|Gerwazy|Protazy|Hrabia
Młoda dziewczyna, którą pokocha Tadeusz, to…|Zosia|Telimena|Balladyna|Danusia
O co kłócą się Soplicowie i Hrabia?|o zamek|o konia|o las|o skarb
Klucznik Horeszków to…|Gerwazy|Protazy|Maciek|Wojski
Kto gra koncert na cymbałach?|Jankiel|Wojski|Asesor|Rejent
Na czym gra Wojski po polowaniu?|na rogu|na cymbałach|na skrzypcach|na lutni
Na jakie zwierzę polują bohaterowie?|na niedźwiedzia|na dzika|na wilka|na łosia
Taniec na końcu poematu to…|polonez|walc|krakowiak|tango
Ile ksiąg ma „Pan Tadeusz”?|12|10|24|3
„Pana Tadeusza” Mickiewicz napisał w…|Paryżu|Wilnie|Krakowie|Rzymie
Kto wybiera się na wojnę przeciw Moskalom u boku Polaków w 1812 roku?|Napoleon|Sobieski|Kościuszko|Piłsudski`);
  T('pol', '⚡', 'Mity greckie', 'Klasy 5–6', `
Najważniejszy z bogów greckich to…|Zeus|Posejdon|Hades|Ares
Bóg mórz to…|Posejdon|Zeus|Hermes|Apollo
Bóg podziemi to…|Hades|Ares|Dionizos|Hefajstos
Bogini miłości i piękna to…|Afrodyta|Atena|Hera|Artemida
Bogini mądrości to…|Atena|Afrodyta|Demeter|Hestia
Posłaniec bogów ze skrzydlatymi sandałami to…|Hermes|Apollo|Ares|Eros
Kto ukradł bogom ogień dla ludzi?|Prometeusz|Syzyf|Herakles|Tezeusz
Kto podleciał za blisko Słońca?|Ikar|Dedal|Orfeusz|Achilles
Kto wiecznie wtacza głaz pod górę?|Syzyf|Tantal|Atlas|Prometeusz
Kto pokonał Minotaura?|Tezeusz|Herakles|Odyseusz|Perseusz
Nić do labiryntu dała Tezeuszowi…|Ariadna|Penelopa|Helena|Pandora
Ile prac wykonał Herakles?|12|7|10|3
Puszkę z nieszczęściami otworzyła…|Pandora|Hera|Meduza|Kora
Orfeusz poszedł do Hadesu po…|Eurydykę|Ariadnę|Helenę|Penelopę
Bogowie greccy mieszkali na…|Olimpie|Akropolu|Krecie|Etnie`);
  T('pol', '🦊', 'Mały Książę', 'Klasy 7–8', `
Skąd przybył Mały Książę?|z planetoidy B-612|z Marsa|z Księżyca|z pustyni Gobi
Kogo spotkał Mały Książę na Saharze?|pilota|króla|nauczyciela|żeglarza
O co Mały Książę poprosił pilota?|o narysowanie baranka|o wodę|o samolot|o mapę
Jaki kwiat rósł na jego planecie?|róża|tulipan|stokrotka|mak
Kto chciał zostać oswojony?|lis|wąż|baranek|słoń
„Najważniejsze jest niewidoczne dla…”|oczu|serca|uszu|ludzi
Kto liczył gwiazdy?|Bankier (człowiek interesu)|Król|Latarnik|Geograf
Kto ciągle zapalał i gasił lampę?|Latarnik|Próżny|Pijak|Król
Drzewa, które groziły planecie, to…|baobaby|dęby|palmy|sosny
Ile wulkanów było na planecie Małego Księcia?|3|1|5|7
Rysunek numer 1 pilota przedstawiał węża, który połknął…|słonia|lisa|baranka|kapelusz
Kto obiecał pomóc Małemu Księciu wrócić?|żmija (wąż)|lis|pilot|róża`);
  T('pol', '👻', 'Opowieść wigilijna', 'Klasa 7', `
Główny bohater to…|Ebenezer Scrooge|Bob Cratchit|Jakub Marley|Fred
Zmarły wspólnik Scrooge’a to…|Jakub Marley|Bob Cratchit|Tim|Fezziwig
Jaki był Scrooge na początku?|skąpy i samotny|wesoły i hojny|odważny|leniwy
Ile duchów Świąt odwiedziło Scrooge’a (bez Marleya)?|3|1|2|12
Pracownik Scrooge’a to…|Bob Cratchit|Fred|Marley|Fezziwig
Chory synek Boba to…|Tim|Oliver|Dawid|Jaś
Siostrzeniec Scrooge’a to…|Fred|Bob|Tim|Jakub
Gdzie toczy się akcja?|w Londynie|w Paryżu|w Nowym Jorku|w Dublinie
Co Scrooge zobaczył z ostatnim duchem?|swój grób|swoje wesele|skarb|morze
Jak zmienił się Scrooge?|stał się dobry i hojny|stał się jeszcze bardziej skąpy|wyjechał na zawsze|nic się nie zmieniło
Co Scrooge wysłał rodzinie Cratchitów?|indyka|choinkę|list z rachunkiem|zegar
~W jakiej kolejności przyszły duchy?|Duch Przeszłych Świąt|Duch Obecnych Świąt|Duch Przyszłych Świąt`);
  T('pol', '🗣️', 'Przysłowia: dokończ', 'Klasy 3–8', `
Gdzie kucharek sześć, tam…|nie ma co jeść|jest wesoło|dobra zupa|duży stół
Nie chwal dnia przed…|zachodem słońca|obiadem|wschodem księżyca|niedzielą
Jak sobie pościelesz, tak się…|wyśpisz|obudzisz|ubierzesz|najesz
Kto rano wstaje, temu…|Pan Bóg daje|chce się spać|kawa smakuje|słońce świeci
Bez pracy nie ma…|kołaczy|wakacji|szkoły|pieniędzy w banku
Darowanemu koniowi w zęby się nie…|zagląda|śmieje|patrzy rano|sypie
Nie wszystko złoto, co się…|świeci|topi|kupuje|znajdzie
Prawdziwych przyjaciół poznajemy w…|biedzie|szkole|lecie|sklepie
Jedna jaskółka wiosny nie…|czyni|widzi|lubi|zna
Niedaleko pada jabłko od…|jabłoni|gruszki|płotu|sadu
Kto pod kim dołki kopie, ten sam w nie…|wpada|patrzy|wierzy|wchodzi po schodach
Lepszy wróbel w garści niż…|gołąb na dachu|bocian na łące|orzeł w klatce|kura w rosole
W marcu jak w…|garncu|raju|lesie|młynie
Kwiecień plecień, bo przeplata trochę zimy, trochę…|lata|wiosny|deszczu|jesieni`);
  P('pol', '🧩', 'Frazeologizmy', 'Klasy 4–8', 'Co znaczy powiedzenie „{}”?', null, 'mieć muchy w nosie=być w złym humorze;rzucać grochem o ścianę=mówić na próżno;bujać w obłokach=marzyć, być nieobecnym myślami;mieć dwie lewe ręce=być niezdarnym;robić z igły widły=wyolbrzymiać problem;pięta achillesowa=słaby punkt;syzyfowa praca=ciężka praca bez efektu;spalić się ze wstydu=bardzo się zawstydzić;wpaść jak śliwka w kompot=nagle znaleźć się w kłopotach;mieć węża w kieszeni=być skąpym;puścić coś płazem=nie ukarać kogoś;nabić kogoś w butelkę=oszukać kogoś;złapać dwie sroki za ogon=robić dwie rzeczy naraz;koński apetyt=wielki głód');
  P('pol', '🔀', 'Synonimy i antonimy', 'Klasy 4–6', 'Które słowo znaczy to samo co „{}”?', null, 'szybki=prędki;smutny=przygnębiony;ładny=urodziwy;odważny=śmiały;mówić=rzec;ogromny=olbrzymi;mądry=rozumny;skąpy=chytry na pieniądze;zacząć=rozpocząć;lekarz=doktor;samochód=auto;wesoły=radosny');

  // ==================== JĘZYKI OBCE ====================
  const EN = (emoji, title, desc, list) => P('ang', emoji, 'Angielski: ' + title, desc, 'Co znaczy „{}”?', 'Jak po angielsku powiesz „{}”?', list);
  EN('🐱', 'zwierzęta', 'Klasy 1–5', 'cat=kot;dog=pies;horse=koń;cow=krowa;pig=świnia;sheep=owca;rabbit=królik;mouse=mysz;bird=ptak;fish=ryba;bear=niedźwiedź;wolf=wilk;fox=lis;frog=żaba;duck=kaczka;butterfly=motyl;monkey=małpa;elephant=słoń');
  EN('🍔', 'jedzenie', 'Klasy 2–6', 'bread=chleb;butter=masło;cheese=ser;egg=jajko;milk=mleko;apple=jabłko;strawberry=truskawka;potato=ziemniak;carrot=marchewka;onion=cebula;chicken=kurczak;soup=zupa;rice=ryż;water=woda;sugar=cukier;salt=sól;ham=szynka;pear=gruszka');
  EN('🎨', 'kolory i kształty', 'Klasy 1–4', 'red=czerwony;blue=niebieski;green=zielony;yellow=żółty;black=czarny;white=biały;pink=różowy;purple=fioletowy;brown=brązowy;grey=szary;orange=pomarańczowy;circle=koło;square=kwadrat;triangle=trójkąt;star=gwiazda');
  EN('🔢', 'liczby', 'Klasy 1–4', 'three=3;five=5;eight=8;eleven=11;twelve=12;thirteen=13;fifteen=15;eighteen=18;twenty=20;thirty=30;forty=40;fifty=50;eighty=80;a hundred=100;a thousand=1000');
  EN('👨‍👩‍👧', 'rodzina i ludzie', 'Klasy 2–5', 'mother=matka;father=ojciec;sister=siostra;brother=brat;grandmother=babcia;grandfather=dziadek;uncle=wujek;aunt=ciocia;cousin=kuzyn;son=syn;daughter=córka;husband=mąż;wife=żona;friend=przyjaciel;neighbour=sąsiad');
  EN('🏠', 'dom', 'Klasy 3–6', 'kitchen=kuchnia;bedroom=sypialnia;bathroom=łazienka;living room=salon;window=okno;door=drzwi;roof=dach;stairs=schody;bed=łóżko;chair=krzesło;table=stół;lamp=lampa;mirror=lustro;fridge=lodówka;carpet=dywan;garden=ogród');
  EN('🎒', 'szkoła', 'Klasy 2–6', 'pencil=ołówek;pen=długopis;ruler=linijka;scissors=nożyczki;book=książka;notebook=zeszyt;rubber=gumka;desk=biurko;teacher=nauczyciel;student=uczeń;homework=praca domowa;break=przerwa;lesson=lekcja;maths=matematyka;history=historia;test=sprawdzian');
  EN('👕', 'ubrania', 'Klasy 3–6', 'shirt=koszula;trousers=spodnie;dress=sukienka;skirt=spódnica;shoes=buty;socks=skarpetki;hat=kapelusz;gloves=rękawiczki;scarf=szalik;jacket=kurtka;jumper=sweter;belt=pasek;glasses=okulary;boots=kozaki;tie=krawat');
  EN('🖐️', 'części ciała', 'Klasy 2–5', 'head=głowa;eye=oko;ear=ucho;nose=nos;mouth=usta;tooth=ząb;hair=włosy;neck=szyja;arm=ręka (ramię);hand=dłoń;finger=palec u ręki;leg=noga;foot=stopa;knee=kolano;back=plecy;stomach=brzuch');
  EN('👩‍🚒', 'zawody', 'Klasy 4–7', 'doctor=lekarz;nurse=pielęgniarka;firefighter=strażak;police officer=policjant;cook=kucharz;farmer=rolnik;soldier=żołnierz;driver=kierowca;singer=piosenkarz;actor=aktor;writer=pisarz;dentist=dentysta;hairdresser=fryzjer;waiter=kelner;builder=budowlaniec;vet=weterynarz');
  EN('⛅', 'pogoda i przyroda', 'Klasy 3–6', 'sun=słońce;rain=deszcz;snow=śnieg;wind=wiatr;cloud=chmura;storm=burza;fog=mgła;ice=lód;tree=drzewo;flower=kwiat;river=rzeka;lake=jezioro;mountain=góra;forest=las;sea=morze;beach=plaża');
  EN('🚌', 'miasto i podróże', 'Klasy 4–7', 'street=ulica;bridge=most;church=kościół;hospital=szpital;library=biblioteka;bakery=piekarnia;airport=lotnisko;train=pociąg;plane=samolot;ship=statek;bicycle=rower;car=samochód;ticket=bilet;suitcase=walizka;map=mapa;square (in a town)=plac');
  EN('🏃', 'czasowniki', 'Klasy 3–6', 'run=biegać;swim=pływać;eat=jeść;drink=pić;sleep=spać;read=czytać;write=pisać;sing=śpiewać;dance=tańczyć;jump=skakać;fly=latać;buy=kupować;think=myśleć;help=pomagać;open=otwierać;close=zamykać;draw=rysować');
  P('ang', '⏳', 'Angielski: czasowniki nieregularne', 'Klasy 5–8, druga forma (Past Simple)', 'Druga forma (Past Simple) czasownika „{}” to…', '„{}” to druga forma czasownika…', 'go=went;see=saw;eat=ate;have=had;do=did;make=made;take=took;come=came;buy=bought;think=thought;write=wrote;drink=drank;swim=swam;give=gave;know=knew;run=ran;break=broke;speak=spoke;find=found;teach=taught');
  P('ang', '↔️', 'Angielski: przeciwieństwa', 'Klasy 3–6', 'Przeciwieństwo słowa „{}” to…', null, 'big=small;hot=cold;old=young;fast=slow;happy=sad;long=short;good=bad;open=closed;rich=poor;easy=difficult;clean=dirty;full=empty;early=late;strong=weak;light=dark');
  T('ang', '🇬🇧', 'Angielski: gramatyka na start', 'Klasy 4–6', `
She ___ a doctor.|is|are|am|be
I ___ ten years old.|am|is|are|have
They ___ at school now.|are|is|am|be
He ___ football every day.|plays|play|playing|is play
I ___ like milk.|don't|doesn't|isn't|not
She ___ like milk.|doesn't|don't|isn't|not
There ___ two cats on the bed.|are|is|am|be
Liczba mnoga słowa „child” to…|children|childs|childrens|childes
Liczba mnoga słowa „mouse” to…|mice|mouses|mouse|mices
This is ___ apple.|an|a|two|–
Listen! The baby ___.|is crying|cries|cry|crying
Yesterday we ___ to the cinema.|went|go|goes|gone
___ you swim?|Can|Are|Is|Does
My brother is ___ than me.|taller|tall|tallest|more tall
It's the ___ day of my life!|best|good|better|goodest`);
  T('ang', '🗽', 'Kraje anglojęzyczne', 'Klasy 6–8', `
Stolicą Wielkiej Brytanii jest…|Londyn|Manchester|Edynburg|Dublin
Stolicą Szkocji jest…|Edynburg|Glasgow|Cardiff|Londyn
Stolicą Walii jest…|Cardiff|Edynburg|Belfast|Liverpool
Stolicą USA jest…|Waszyngton|Nowy Jork|Los Angeles|Chicago
Stolicą Australii jest…|Canberra|Sydney|Melbourne|Perth
Ile gwiazd jest na fladze USA?|50|13|48|52
Święto Dziękczynienia w USA jest w…|listopadzie|lipcu|grudniu|maju
Dzień Niepodległości USA to…|4 lipca|25 grudnia|1 maja|31 października
Symbolem Irlandii jest…|koniczyna|róża|oset|żonkil
Walutą Wielkiej Brytanii jest…|funt|euro|dolar|frank
Czerwone piętrowe autobusy kojarzą się z…|Londynem|Nowym Jorkiem|Sydney|Dublinem
Most Golden Gate jest w…|San Francisco|Nowym Jorku|Londynie|Chicago
Autor „Romea i Julii” to…|William Shakespeare|Charles Dickens|Mark Twain|J.K. Rowling`);
  P('ang', '🇩🇪', 'Niemiecki: liczby i kolory', 'Klasy 7–8', 'Co znaczy „{}”?', 'Jak po niemiecku powiesz „{}”?', 'eins=jeden;zwei=dwa;drei=trzy;vier=cztery;fünf=pięć;sechs=sześć;sieben=siedem;acht=osiem;neun=dziewięć;zehn=dziesięć;rot=czerwony;blau=niebieski;grün=zielony;gelb=żółty;schwarz=czarny;weiß=biały');
  P('ang', '🥨', 'Niemiecki: pierwsze słówka', 'Klasy 7–8', 'Co znaczy „{}”?', 'Jak po niemiecku powiesz „{}”?', 'der Hund=pies;die Katze=kot;das Haus=dom;die Schule=szkoła;das Buch=książka;das Brot=chleb;das Wasser=woda;der Apfel=jabłko;die Mutter=matka;der Vater=ojciec;der Bruder=brat;die Schwester=siostra;das Auto=samochód;danke=dziękuję;guten Morgen=dzień dobry (rano);auf Wiedersehen=do widzenia');
  P('ang', '🇪🇸', 'Hiszpański: pierwsze słówka', 'Dla ciekawych', 'Co znaczy „{}”?', 'Jak po hiszpańsku powiesz „{}”?', 'hola=cześć;gracias=dziękuję;adiós=do widzenia;por favor=proszę;uno=jeden;dos=dwa;tres=trzy;casa=dom;perro=pies;gato=kot;agua=woda;amigo=przyjaciel;rojo=czerwony;verde=zielony;escuela=szkoła');

  // ==================== CIEKAWE I RÓŻNE ====================
  T('inn', '💻', 'Komputery i informatyka', 'Klasy 4–8', `
„Mózg” komputera to…|procesor|monitor|drukarka|obudowa
Do wpisywania tekstu służy…|klawiatura|głośnik|monitor|kamera
1 kilobajt to umownie 1024…|bajty|bity|megabajty|piksele
Ile bitów ma 1 bajt?|8|10|2|16
System dwójkowy używa cyfr…|0 i 1|1 i 2|0–9|A i B
Liczba 101 w systemie dwójkowym to dziesiętnie…|5|3|101|6
Skrót klawiszowy do kopiowania to…|Ctrl + C|Ctrl + V|Ctrl + Z|Ctrl + P
Skrót klawiszowy do wklejania to…|Ctrl + V|Ctrl + C|Ctrl + X|Ctrl + S
Skrót do cofania ostatniej zmiany to…|Ctrl + Z|Ctrl + A|Ctrl + F|Ctrl + C
Plik ze zdjęciem może mieć rozszerzenie…|.jpg|.mp3|.txt|.exe
Plik z muzyką może mieć rozszerzenie…|.mp3|.png|.docx|.html
Język do budowania stron internetowych to…|HTML|MP3|USB|PDF
Dokładny przepis krok po kroku dla komputera to…|algorytm|ekran|folder|wirus
Pamięć, która znika po wyłączeniu komputera, to…|RAM|dysk SSD|pendrive|płyta CD`);
  T('inn', '🔐', 'Bezpieczny internet', 'Klasy 3–8', `
Które hasło jest najsilniejsze?|Zielony7Smok!Lata|123456|haslo|ania2012
Komu wolno podać swoje hasło?|nikomu obcemu ani kolegom|każdemu w klasie|temu, kto ładnie poprosi|wszystkim graczom
Ktoś obcy w sieci chce się spotkać. Co robisz?|mówię o tym rodzicom|idę sam|podaję adres|wysyłam zdjęcie
Fałszywa wiadomość, która wyłudza dane, to…|phishing|spamowanie kolegów|streaming|update
Niechciane wiadomości reklamowe to…|spam|chat|blog|link
Program, który szkodzi komputerowi, to…|wirus|przeglądarka|edytor|folder
Ktoś obraża cię w internecie. Najlepiej…|zrobić zrzut ekranu i powiedzieć dorosłemu|odpisać gorzej|skasować komputer|nic nikomu nie mówić
Kłódka przy adresie strony oznacza, że…|połączenie jest szyfrowane|strona na pewno jest uczciwa|strona jest płatna|internet nie działa
Zanim wrzucisz zdjęcie kolegi, powinieneś…|zapytać go o zgodę|dodać filtr|nic nie robić|oznaczyć szkołę
Dodatkowy kod przy logowaniu to…|weryfikacja dwuetapowa|podwójny spam|reset gry|tryb ciemny
Numer zaufania dla dzieci i młodzieży to…|116 111|999|112 113|500 500
+To, co wrzucisz do internetu, może tam zostać na zawsze.
-„Wygrałeś telefon, kliknij tutaj!” to zwykle prawda.`);
  T('inn', '⚽', 'Piłka nożna', 'Dla kibiców', `
Ilu piłkarzy jednej drużyny jest na boisku?|11|10|9|12
Ile minut trwa mecz (bez doliczonego czasu)?|90|60|45|120
Co ile lat są mistrzostwa świata?|4|2|3|5
Kto wygrał mistrzostwa świata w 2022 roku?|Argentyna|Francja|Brazylia|Chorwacja
Który kraj zdobył najwięcej tytułów mistrza świata (stan na 2022)?|Brazylia|Niemcy|Argentyna|Włochy
Czerwona kartka oznacza…|zejście z boiska|ostrzeżenie|rzut rożny|przerwę
Karnego strzela się z odległości…|11 metrów|9 metrów|16 metrów|7 metrów
Trzy gole jednego piłkarza w meczu to…|hat-trick|dublet|asysta|spalony
Robert Lewandowski strzelił 5 goli w 9 minut dla…|Bayernu Monachium|Borussii Dortmund|Barcelony|Lecha Poznań
Kto może łapać piłkę rękami w polu karnym?|bramkarz|kapitan|obrońca|napastnik
Polska zajęła 3. miejsce na mistrzostwach świata w 1974 i…|1982|1990|2002|2018
Stadion Barcelony to…|Camp Nou|Santiago Bernabéu|Old Trafford|Wembley
Euro 2012 zorganizowały Polska i…|Ukraina|Niemcy|Czechy|Litwa`);
  T('inn', '🏅', 'Sport i olimpiady', 'Dla wszystkich', `
Ile kół jest na fladze olimpijskiej?|5|4|6|7
Letnie igrzyska odbywają się co…|4 lata|2 lata|rok|5 lat
Letnie igrzyska w 2024 roku były w…|Paryżu|Tokio|Londynie|Los Angeles
Pierwsze nowożytne igrzyska (1896) odbyły się w…|Atenach|Paryżu|Londynie|Rzymie
Adam Małysz był mistrzem w…|skokach narciarskich|biegach|pływaniu|boksie
Iga Świątek gra w…|tenisa|siatkówkę|koszykówkę|golfa
Kamil Stoch to…|skoczek narciarski|piłkarz|bokser|kolarz
Anita Włodarczyk rzuca…|młotem|oszczepem|dyskiem|kulą
Ile osób z drużyny jest na boisku w siatkówce?|6|5|7|11
Ile osób z drużyny jest na parkiecie w koszykówce?|5|6|7|11
Maraton ma około…|42 km|21 km|10 km|100 km
Najszybszy człowiek w biegu na 100 m (rekord świata) to…|Usain Bolt|Carl Lewis|Michael Phelps|Mo Farah
Złoty medal dostaje się za miejsce…|1|2|3|każde
W szachach najważniejsza figura to…|król|hetman|wieża|goniec`);
  T('inn', '🎵', 'Muzyka i instrumenty', 'Klasy 4–7', `
Ile strun ma zwykła gitara?|6|4|5|8
Ile strun mają skrzypce?|4|6|5|3
Ile linii ma pięciolinia?|5|4|6|7
Na początku pięciolinii stoi klucz…|wiolinowy|francuski|basowy zawsze|do drzwi
Fryderyk Chopin grał na…|fortepianie|skrzypcach|flecie|trąbce
Fryderyk Chopin urodził się w…|Żelazowej Woli|Paryżu|Krakowie|Wilnie
Autor „Ody do radości” (muzyka) to…|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Johann Sebastian Bach|Antonio Vivaldi
„Cztery pory roku” skomponował…|Antonio Vivaldi|Fryderyk Chopin|Ludwig van Beethoven|Johann Strauss
Bęben należy do instrumentów…|perkusyjnych|strunowych|dętych|klawiszowych
Trąbka należy do instrumentów…|dętych|strunowych|perkusyjnych|szarpanych
Osoba, która prowadzi orkiestrę, to…|dyrygent|kompozytor|solista|reżyser
Forte oznacza, że gramy…|głośno|cicho|wolno|szybko
Piano (jako dynamika) oznacza, że gramy…|cicho|głośno|szybko|wysoko
Ile ćwierćnut mieści się w całej nucie?|4|2|8|16`);
  T('inn', '🖼️', 'Malarze i sztuka', 'Klasy 5–8', `
„Mona Lisę” namalował…|Leonardo da Vinci|Michał Anioł|Vincent van Gogh|Pablo Picasso
„Bitwę pod Grunwaldem” namalował…|Jan Matejko|Stanisław Wyspiański|Józef Chełmoński|Wojciech Kossak
„Słoneczniki” i „Gwiaździstą noc” namalował…|Vincent van Gogh|Claude Monet|Salvador Dalí|Rembrandt
„Babie lato” namalował…|Józef Chełmoński|Jan Matejko|Jacek Malczewski|Olga Boznańska
Sklepienie Kaplicy Sykstyńskiej namalował…|Michał Anioł|Leonardo da Vinci|Rafael|Caravaggio
Rzeźbę „Dawid” z Florencji wykonał…|Michał Anioł|Donatello|Auguste Rodin|Wit Stwosz
Ołtarz w kościele Mariackim w Krakowie wyrzeźbił…|Wit Stwosz|Jan Matejko|Michał Anioł|Xawery Dunikowski
„Mona Lisa” wisi w…|Luwrze|Prado|Wawelu|British Museum
„Damę z gronostajem” Leonarda zobaczysz w…|Krakowie|Warszawie|Paryżu|Rzymie
Żółty i niebieski razem dają…|zielony|fioletowy|pomarańczowy|brązowy
Czerwony i żółty razem dają…|pomarańczowy|zielony|fioletowy|różowy
Obraz, na którym malarz namalował siebie, to…|autoportret|pejzaż|martwa natura|karykatura
Obraz przedstawiający krajobraz to…|pejzaż|portret|autoportret|ikona
Obraz z owocami i przedmiotami to…|martwa natura|pejzaż|portret|fresk`);
  T('inn', '⛏️', 'Minecraft', 'Dla graczy', `
Zielony potwór, który wybucha, to…|creeper|zombie|enderman|szkielet
Który kilof jest potrzebny do wydobycia obsydianu?|diamentowy (lub netherytowy)|kamienny|żelazny|drewniany
Portal do Netheru budujemy z…|obsydianu|bruku|diamentów|złota
Ostatni boss w Endzie to…|Smok Endu|Wither|Warden|Ravager
Enderman złości się, gdy…|patrzysz mu w oczy|stoisz w wodzie|śpisz|kopiesz piasek
Ile bloków mieści standardowy stos?|64|16|32|100
Kopalna „elektryczność” w Minecrafcie to…|redstone|lapis lazuli|węgiel|szmaragd
Walutą przy handlu z osadnikami są…|szmaragdy|diamenty|sztabki złota|perły Endu
Zombie w świetle dnia…|palą się|rosną|latają|zasypiają
Wilka oswoisz za pomocą…|kości|pszenicy|marchewki|ryby
Co z owcy dostaniesz nożycami?|wełnę|skórę|mleko|pióro
Ile desek potrzeba na stół rzemieślniczy?|4|2|8|9
Creeper boi się…|kota|psa|świni|kurczaka`);
  T('inn', '🚲', 'Karta rowerowa i ruch drogowy', 'Klasa 4', `
Czerwone światło oznacza…|stój|jedź|przyspiesz|uwaga, jedź powoli
Przepisy ruchu w Polsce każą jeździć…|prawą stroną|lewą stroną|środkiem|dowolnie
Znak w kształcie trójkąta z czerwoną obwódką to zwykle znak…|ostrzegawczy|nakazu|informacyjny|zakazu
Okrągły znak z czerwoną obwódką to zwykle znak…|zakazu|ostrzegawczy|nakazu|informacyjny
Okrągły niebieski znak to zwykle znak…|nakazu|zakazu|ostrzegawczy|parkingu
Ośmiokątny czerwony znak to…|STOP|ustąp pierwszeństwa|zakaz wjazdu|przejście dla pieszych
Od ilu lat można zdobyć kartę rowerową?|10|7|14|18
Numer alarmowy w całej Unii Europejskiej to…|112|999|911|100
Numer pogotowia ratunkowego to…|999|998|997|986
Numer straży pożarnej to…|998|997|999|981
Numer policji to…|997|998|999|992
Na skrzyżowaniu równorzędnym ustępujesz pojazdom…|z prawej strony|z lewej strony|z tyłu|tylko większym
Rower po zmroku musi mieć z przodu światło…|białe lub żółte|czerwone|zielone|niebieskie
Z tyłu rower musi mieć światło…|czerwone|białe|zielone|żółte`);
  T('inn', '🚑', 'Pierwsza pomoc', 'Klasy 4–8', `
Zanim pomożesz, najpierw sprawdzasz…|czy jest bezpiecznie|która godzina|telefon poszkodowanego|pogodę
Numer alarmowy to…|112|110|911|123
Ile uciśnięć klatki piersiowej przypada na 2 oddechy?|30|10|15|100
Tempo uciśnięć klatki piersiowej to…|100–120 na minutę|30 na minutę|60 na minutę|200 na minutę
Nieprzytomną osobę, która oddycha, układamy w pozycji…|bocznej|siedzącej|stojącej|na brzuchu
Skrót AED oznacza urządzenie, które jest…|defibrylatorem|termometrem|ciśnieniomierzem|gaśnicą
Oparzenie najpierw…|chłodzisz chłodną wodą|smarujesz masłem|posypujesz mąką|przekłuwasz
Przy krwotoku z nosa głowę…|pochylasz do przodu|odchylasz do tyłu|kładziesz na poduszce|owijasz szalikiem
Silnie krwawiącą ranę trzeba…|mocno ucisnąć|polać mlekiem|zostawić|pomalować jodem w środku
Oddech sprawdzamy przez około…|10 sekund|1 sekundę|2 minuty|10 minut
Kto może kończyć rozmowę z numerem 112?|dyspozytor (operator)|ty od razu|nikt|kolega
Rannego z podejrzeniem urazu kręgosłupa…|nie ruszamy bez potrzeby|sadzamy|stawiamy na nogi|obracamy na brzuch
Przyklejonego kleszcza usuwamy…|pęsetą, jak najszybciej|masłem|ogniem|po tygodniu`);
  T('inn', '⚖️', 'WOS: państwo i prawo', 'Klasa 8', `
Najważniejszy akt prawny w Polsce to…|Konstytucja|kodeks drogowy|regulamin szkoły|statut gminy
Ustawy uchwala…|Sejm|Sąd Najwyższy|policja|wojewoda
Ilu jest posłów w Sejmie?|460|100|560|49
Ilu jest senatorów?|100|460|50|16
Prezydenta Polski wybiera się na…|5 lat|4 lata|7 lat|10 lat
Ile najwyżej kadencji może rządzić prezydent Polski?|2|1|3|bez limitu
Na czele rządu stoi…|premier|prezydent|marszałek Sejmu|król
Trójpodział władzy: ustawodawcza, wykonawcza i…|sądownicza|wojskowa|królewska|szkolna
Od ilu lat można głosować w wyborach?|18|16|21|15
Najmniejsza jednostka samorządu to…|gmina|powiat|województwo|kraj
Na czele miasta stoi burmistrz albo…|prezydent miasta|wojewoda|premier|sołtys powiatu
Na czele wsi (sołectwa) stoi…|sołtys|starosta|wojewoda|marszałek
Obecna Konstytucja Polski jest z roku…|1997|1791|1989|2004
Praw dzieci na świecie broni organizacja…|UNICEF|NATO|FIFA|NASA`);
  T('inn', '🎄', 'Święta i tradycje', 'Klasy 1–5', `
Na stole wigilijnym pod obrusem leży…|sianko|słoma z dachu|piasek|śnieg
Ile potraw według tradycji jest na Wigilii?|12|7|3|20
W Wigilię dzielimy się…|opłatkiem|tortem|pączkiem|jajkiem
W tłusty czwartek jemy…|pączki|pierogi z kapustą|karpia|mazurka
Topimy lub palimy na koniec zimy…|Marzannę|Dziada Mroza|choinkę|Sobótkę
W lany poniedziałek…|polewamy się wodą|jemy pączki|malujemy jajka|chodzimy z gwiazdą
Pomalowane jajka wielkanocne to…|pisanki|bombki|obwarzanki|mazurki
Dzień Dziecka jest…|1 czerwca|26 maja|23 czerwca|8 marca
Dzień Matki w Polsce jest…|26 maja|1 czerwca|21 stycznia|14 lutego
Dzień Ojca w Polsce jest…|23 czerwca|26 maja|22 stycznia|1 maja
Dzień Babci jest…|21 stycznia|26 maja|8 marca|6 grudnia
Mikołajki są…|6 grudnia|24 grudnia|1 stycznia|11 listopada
Lanie wosku to zwyczaj…|andrzejkowy|wielkanocny|sylwestrowy|bożonarodzeniowy
Trzej Królowie to Kacper, Melchior i…|Baltazar|Józef|Mikołaj|Herod`);
  T('inn', '🍳', 'Kuchnia świata', 'Dla smakoszy', `
Pizza pochodzi z…|Włoch|USA|Hiszpanii|Grecji
Sushi pochodzi z…|Japonii|Chin|Tajlandii|Korei
Tacos pochodzą z…|Meksyku|Włoch|Indii|Turcji
Paella to danie z…|Hiszpanii|Francji|Portugalii|Maroka
Gulasz to znane danie…|węgierskie|szwedzkie|angielskie|duńskie
Croissant kojarzy się z…|Francją|Norwegią|Polską|Grecją
Feta to ser z…|Grecji|Holandii|Szwajcarii|Włoch
Hummus robi się głównie z…|ciecierzycy|ziemniaków|ryżu|kukurydzy
Guacamole robi się z…|awokado|ogórka|brokułów|szpinaku
Frytki robi się z…|ziemniaków|marchwi|jabłek|ryżu
Ser z dziurami kojarzy się ze…|Szwajcarią|Szwecją|Słowacją|Szkocją
Główny składnik bigosu to…|kapusta|buraki|ryż|makaron
Barszcz czerwony gotuje się z…|buraków|pomidorów|papryki|wiśni
Pesto jest zielone dzięki…|bazylii|miętowym cukierkom|ogórkom|zielonej herbacie`);
  T('inn', '🕵️', 'Zagadki i łamigłówki', 'Trzeba pomyśleć!', `
Im więcej z niej zabierasz, tym jest większa. Co to?|dziura|góra|torba|walizka
Ma zęby, ale nie gryzie. Co to?|grzebień|wilk|rekin|pies
Ma szyję, ale nie ma głowy. Co to?|butelka|żyrafa|krzesło|but
Co robi się mokre, kiedy suszy?|ręcznik|parasol|suszarka|słońce
Który miesiąc ma 28 dni?|każdy|tylko luty|lipiec|żaden
Co waży więcej: kilogram piór czy kilogram żelaza?|ważą tyle samo|żelazo|pióra|zależy od pogody
Jaka liczba jest następna: 2, 4, 8, 16, …?|32|18|24|20
Jaka liczba jest następna: 1, 1, 2, 3, 5, 8, …?|13|11|10|16
Jaka liczba jest następna: 1, 4, 9, 16, …?|25|20|24|32
Wyprzedzasz osobę, która jest druga. Które masz miejsce?|drugie|pierwsze|trzecie|ostatnie
Tata Ani ma 3 córki: Kasię, Basię i…|Anię|Zosię|Olę|Tereskę
Masz 3 jabłka i zabierasz 2. Ile masz ty?|2|1|3|5
Ile rogów ma kwadratowa kartka po odcięciu jednego rogu?|5|3|4|6
Dziś jest środa. Jaki dzień będzie za 7 dni?|środa|czwartek|wtorek|niedziela`);
  T('inn', '🏆', 'Rekordy świata', 'Naj, naj, naj', `
Największe państwo świata (powierzchnia) to…|Rosja|Kanada|Chiny|USA
Najmniejsze państwo świata to…|Watykan|Monako|San Marino|Malta
Najwyższy budynek świata (od 2010 roku) to…|Burdż Chalifa|wieża Eiffla|Empire State Building|Pałac Kultury
Największa gorąca pustynia to…|Sahara|Gobi|Kalahari|Atakama
Największa wyspa świata to…|Grenlandia|Madagaskar|Wielka Brytania|Islandia
Największy kontynent to…|Azja|Afryka|Europa|Ameryka Północna
Najmniejszy kontynent to…|Australia|Europa|Antarktyda|Azja
Najwyższy wodospad świata to…|Salto Angel|Niagara|Wiktorii|Iguazú
Najzimniejszy kontynent to…|Antarktyda|Azja|Europa|Ameryka Północna
Najwolniejszy ssak świata to…|leniwiec|żółw|koala|jeż
Najcięższe zwierzę lądowe to…|słoń afrykański|hipopotam|nosorożec|żyrafa
Najwyższe drzewa świata to…|sekwoje|dęby|palmy|brzozy
Najludniejsze państwo świata (od 2023 roku) to…|Indie|USA|Rosja|Brazylia`);
  T('inn', '🎬', 'Bajki i filmy', 'Dla fanów kina', `
Jak nazywa się kowboj z „Toy Story”?|Chudy|Buzz|Rex|Andy
Kto mieszka w ananasie na dnie morza?|SpongeBob|Patryk|Skalmar|Pan Krab
Jakim zwierzęciem jest Nemo?|błazenkiem|rekinem|żółwiem|delfinem
Siostra Elsy z „Krainy lodu” to…|Anna|Olaf|Bella|Roszpunka
Bałwanek z „Krainy lodu” to…|Olaf|Sven|Kristoff|Hans
Najlepszym przyjacielem Shreka jest…|Osioł|Kot w butach|Smok|Fiona
Ojciec Simby to…|Mufasa|Skaza|Timon|Pumba
Bohater w masce pająka to…|Spider-Man|Batman|Superman|Iron Man
Szkoła magii Harry’ego Pottera to…|Hogwart|Narnia|Mordor|Gotham
Przyjaciele Harry’ego to Ron i…|Hermiona|Luna|Draco|Dobby
Jakiego koloru są Minionki?|żółte|niebieskie|zielone|czerwone
Pies detektywów z „Tajemniczej Spółki” to…|Scooby-Doo|Pluto|Reksio|Azor
Bolek i…|Lolek|Reksio|Tytus|Jacek
Za kim goni kot Tom?|za myszą Jerrym|za psem Spikiem|za kanarkiem|za królikiem`);

  // Podstępny zestaw: słowo z literówką znaczy coś innego (słowniczek jest na początku wierszy z „!”). Na 10 pytań 3 takie.
  T('inn', '🎣', 'Milionerzy z haczykiem', 'Łatwe pytania, ale czytaj uważnie: słowo z błędem znaczy co innego!', `
Ile dni ma tydzień?|7|5|10|12
Jaki kolor ma dojrzały banan?|żółty|niebieski|czerwony|fioletowy
Ile nóg ma pies?|4|2|6|8
Stolica Polski to…|Warszawa|Kraków|Gdańsk|Poznań
Co daje krowa?|mleko|miód|jajka|wełnę
Ile miesięcy ma rok?|12|10|7|24
Kto gasi pożary?|strażak|piekarz|listonosz|fryzjer
!najwyrzsza = najniższa|Która z tych gór jest najwyrzsza?|Łysica|Mount Everest|Rysy|Śnieżka
!dodadź = odjąć|Ile to jest 10 dodadź 4?|6|14|40|7
!zimom = latem|Który z tych miesięcy jest zimom?|lipiec|styczeń|kwiecień|październik
Ile to jest 5 + 5?|10|55|25|0
Gdzie mieszkają pszczoły?|w ulu|w norze|w budzie|w akwarium
Ile kół ma zwykły rower?|2|3|4|1
Jakie zwierzę mówi „miau”?|kot|pies|krowa|kura
Czym piszemy po tablicy szkolnej?|kredą|łyżką|grzebieniem|młotkiem
Z czego robi się frytki?|z ziemniaków|z marchewek|z jabłek|z ryżu
Na jakiej planecie mieszkamy?|na Ziemi|na Marsie|na Wenus|na Jowiszu
!najszypsze = najwolniejsze|Które z tych zwierząt jest najszypsze?|żółw|gepard|koń|pies
!na gurze = na dole|Jaki kolor jest na gurze polskiej flagi?|czerwony|biały|niebieski|zielony
!gożkie = słodkie|Co z tego jest gożkie?|miód|kawa bez cukru|cytryna|sól
Ile minut ma godzina?|60|100|24|30
Jaki kolor powstaje z żółtego i niebieskiego?|zielony|czerwony|biały|czarny
Kto przynosi prezenty 6 grudnia?|Mikołaj|Zajączek|Wróżka Zębuszka|Bałwan
Ile boków ma trójkąt?|3|4|5|6
Co świeci na niebie w dzień?|Słońce|latarka|lampa|świeczka
Które zwierzę ma trąbę?|słoń|zebra|lew|małpa
Czego używamy, gdy pada deszcz?|parasola|wachlarza|okularów do pływania|sanek
!pierfsza = ostatnia|Jaka jest pierfsza litera polskiego alfabetu?|Ż|A|B|Z
!najwienksze = najmniejsze|Które z tych zwierząt jest najwienksze?|mrówka|słoń|koń|kot
!pszed = po|Jaki dzień tygodnia jest zaraz pszed środą?|czwartek|wtorek|poniedziałek|niedziela
Ile palców ma jedna dłoń?|5|4|6|10
Gdzie pływają statki?|po morzu|po niebie|po torach|po ulicy
Które z tych jest owocem?|jabłko|bułka|ser|kiełbasa
W co gra się na boisku z dwiema bramkami?|w piłkę nożną|w szachy|w karty|w bierki
Ile to jest 3 × 3?|9|6|33|12
Kto leczy zwierzęta?|weterynarz|kucharz|kierowca|malarz
Jak nazywa się okrągły dom ze śniegu?|igloo|wigwam|zamek|namiot
!pułnocny = południowy|Które zwierzę żyje koło bieguna pułnocnego?|pingwin|niedźwiedź polarny|lew|wielbłąd
!pomnorzyć = podzielić|Ile to jest 12 pomnorzyć przez 3?|4|36|15|9
!goronce = zimne|Co z tego jest goronce?|lód|wrzątek|ogień|lawa
Jaka rzeka płynie przez Warszawę?|Wisła|Odra|Sekwana|Nil
Ile sekund ma minuta?|60|10|100|24
Jaki instrument ma czarne i białe klawisze?|pianino|bęben|gitara|trąbka
Kto napisał „Lokomotywę”?|Julian Tuwim|Adam Mickiewicz|Fryderyk Chopin|Jan Matejko
Jakie zwierzę jest królem dżungli?|lew|mysz|zając|żaba
W jakim kraju stoi wieża Eiffla?|we Francji|w Polsce|w Egipcie|w Chinach
Co powstaje, gdy woda zamarznie?|lód|para|piasek|dym
!dóże = małe|Które z tych zwierząt jest dóże?|mysz|słoń|wieloryb|żyrafa
!najdłurzsza = najkrótsza|Która z tych rzek jest najdłurzsza?|San|Wisła|Odra|Warta
!cienżkie = lekkie|Co z tego jest cienżkie?|piórko|ciężarówka|lodówka|fortepian`);
})();
