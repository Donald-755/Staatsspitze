/* Staatsspitze – Daten
   Stand: Dezember 2026. Kommissarische/geschäftsführende Amtsinhaber
   (z. B. Geßler 1926, Dieckmann 1960, Ebert jr. 1973, Scheel 1974) werden
   nicht gezählt, aber in den Fakten erwähnt. */

const SERIES = {
  rk:  { label: 'Reichskanzler',        short: 'RK',  office: 'Reichskanzler' },
  rp:  { label: 'Reichspräsident',      short: 'RP',  office: 'Reichspräsident' },
  dso: { label: 'DDR-Staatsoberhaupt',  short: 'DS',  office: 'Staatsoberhaupt der DDR' },
  drc: { label: 'DDR-Regierungschef',   short: 'DR',  office: 'Regierungschef der DDR' },
  sed: { label: 'SED-Chef',             short: 'SED', office: 'Parteichef der SED' },
  bk:  { label: 'Bundeskanzler',        short: 'BK',  office: 'Bundeskanzler' },
  bp:  { label: 'Bundespräsident',      short: 'BP',  office: 'Bundespräsident' }
};

const EPOCHS = [
  { id: 'weimar', name: 'Weimarer Republik', years: '1919–1933' },
  { id: 'ns',     name: 'NS-Zeit',           years: '1933–1945' },
  { id: 'ddr',    name: 'DDR',               years: '1949–1990' },
  { id: 'brd',    name: 'Bundesrepublik',    years: 'seit 1949' }
];

/* Abschnitte = Epoche × Amt. Jeder Abschnitt ist einzeln wählbar. */
const SECTIONS = [
  { id: 'wk',  epoch: 'weimar', name: 'Reichskanzler',        short: 'Weimar · Kanzler' },
  { id: 'wp',  epoch: 'weimar', name: 'Reichspräsidenten',    short: 'Weimar · Präsidenten' },
  { id: 'ns',  epoch: 'ns',     name: 'NS-Zeit 1933–1945',    short: 'NS-Zeit' },
  { id: 'ds',  epoch: 'ddr',    name: 'Staatsoberhäupter',    short: 'DDR · Staat' },
  { id: 'dr',  epoch: 'ddr',    name: 'Regierungschefs',      short: 'DDR · Regierung' },
  { id: 'sd',  epoch: 'ddr',    name: 'SED-Chefs',            short: 'DDR · SED' },
  { id: 'bk',  epoch: 'brd',    name: 'Bundeskanzler',        short: 'BRD · Kanzler' },
  { id: 'bp',  epoch: 'brd',    name: 'Bundespräsidenten',    short: 'BRD · Präsidenten' }
];

const PARTIES = {
  'SPD':       { name: 'SPD',       color: '#D7141A', ink: '#fff' },
  'Zentrum':   { name: 'Zentrum',   color: '#3A3A3A', ink: '#fff' },
  'DVP':       { name: 'DVP',       color: '#D98E04', ink: '#111' },
  'parteilos': { name: 'parteilos', color: '#B9B3A6', ink: '#111' },
  'NSDAP':     { name: 'NSDAP',     color: '#6B4A2B', ink: '#fff' },
  'SED':       { name: 'SED',       color: '#8E0F1E', ink: '#fff' },
  'LDPD':      { name: 'LDPD',      color: '#E8C547', ink: '#111' },
  'CDU':       { name: 'CDU',       color: '#111111', ink: '#fff' },
  'FDP':       { name: 'FDP',       color: '#FFD400', ink: '#111' }
};

/* Personen: id: [Vorname(n), Nachname, Geburtstag, Geburtsort, Region heute, weitere Suchbegriffe] */
const PEOPLE = {
  scheidemann: ['Philipp', 'Scheidemann', '1865-07-26', 'Kassel', 'Hessen'],
  bauer:       ['Gustav', 'Bauer', '1870-01-06', 'Darkehmen (Ostpreußen)', 'Ausland'],
  mueller:     ['Hermann', 'Müller', '1876-05-18', 'Mannheim', 'Baden-Württemberg', ['hermann mueller franken']],
  fehrenbach:  ['Constantin', 'Fehrenbach', '1852-01-11', 'Wellendingen', 'Baden-Württemberg', ['konstantin fehrenbach']],
  wirth:       ['Joseph', 'Wirth', '1879-09-06', 'Freiburg im Breisgau', 'Baden-Württemberg', ['josef wirth']],
  cuno:        ['Wilhelm', 'Cuno', '1876-07-02', 'Suhl', 'Thüringen'],
  stresemann:  ['Gustav', 'Stresemann', '1878-05-10', 'Berlin', 'Berlin'],
  marx:        ['Wilhelm', 'Marx', '1863-01-15', 'Köln', 'Nordrhein-Westfalen'],
  luther:      ['Hans', 'Luther', '1879-03-10', 'Berlin', 'Berlin'],
  bruening:    ['Heinrich', 'Brüning', '1885-11-26', 'Münster', 'Nordrhein-Westfalen'],
  papen:       ['Franz', 'von Papen', '1879-10-29', 'Werl', 'Nordrhein-Westfalen'],
  schleicher:  ['Kurt', 'von Schleicher', '1882-04-07', 'Brandenburg an der Havel', 'Brandenburg'],
  hitler:      ['Adolf', 'Hitler', '1889-04-20', 'Braunau am Inn (Österreich)', 'Ausland'],
  goebbels:    ['Joseph', 'Goebbels', '1897-10-29', 'Rheydt', 'Nordrhein-Westfalen', ['josef goebbels']],
  krosigk:     ['Lutz Graf', 'Schwerin von Krosigk', '1887-08-22', 'Rathmannsdorf', 'Sachsen-Anhalt', ['krosigk', 'schwerin', 'lutz schwerin von krosigk', 'von krosigk']],
  ebert:       ['Friedrich', 'Ebert', '1871-02-04', 'Heidelberg', 'Baden-Württemberg'],
  hindenburg:  ['Paul', 'von Hindenburg', '1847-10-02', 'Posen (heute Polen)', 'Ausland'],
  doenitz:     ['Karl', 'Dönitz', '1891-09-16', 'Grünau bei Berlin', 'Berlin'],
  pieck:       ['Wilhelm', 'Pieck', '1876-01-03', 'Guben', 'Brandenburg'],
  ulbricht:    ['Walter', 'Ulbricht', '1893-06-30', 'Leipzig', 'Sachsen'],
  stoph:       ['Willi', 'Stoph', '1914-07-09', 'Berlin', 'Berlin', ['willy stoph']],
  honecker:    ['Erich', 'Honecker', '1912-08-25', 'Neunkirchen (Saar)', 'Saarland'],
  krenz:       ['Egon', 'Krenz', '1937-03-19', 'Kolberg (heute Polen)', 'Ausland'],
  gerlach:     ['Manfred', 'Gerlach', '1928-05-08', 'Leipzig', 'Sachsen'],
  bergmann:    ['Sabine', 'Bergmann-Pohl', '1946-04-20', 'Eisenach', 'Thüringen', ['bergmann', 'pohl']],
  grotewohl:   ['Otto', 'Grotewohl', '1894-03-11', 'Braunschweig', 'Niedersachsen'],
  sindermann:  ['Horst', 'Sindermann', '1915-09-05', 'Dresden', 'Sachsen'],
  modrow:      ['Hans', 'Modrow', '1928-01-27', 'Jasenitz (heute Polen)', 'Ausland'],
  maiziere:    ['Lothar', 'de Maizière', '1940-03-02', 'Nordhausen', 'Thüringen', ['demaiziere', 'de maiziere', 'maiziere']],
  adenauer:    ['Konrad', 'Adenauer', '1876-01-05', 'Köln', 'Nordrhein-Westfalen'],
  erhard:      ['Ludwig', 'Erhard', '1897-02-04', 'Fürth', 'Bayern'],
  kiesinger:   ['Kurt Georg', 'Kiesinger', '1904-04-06', 'Ebingen', 'Baden-Württemberg', ['kurt kiesinger']],
  brandt:      ['Willy', 'Brandt', '1913-12-18', 'Lübeck', 'Schleswig-Holstein', ['willi brandt']],
  schmidt:     ['Helmut', 'Schmidt', '1918-12-23', 'Hamburg', 'Hamburg'],
  kohl:        ['Helmut', 'Kohl', '1930-04-03', 'Ludwigshafen am Rhein', 'Rheinland-Pfalz'],
  schroeder:   ['Gerhard', 'Schröder', '1944-04-07', 'Mossenberg (Blomberg)', 'Nordrhein-Westfalen'],
  merkel:      ['Angela', 'Merkel', '1954-07-17', 'Hamburg', 'Hamburg'],
  scholz:      ['Olaf', 'Scholz', '1958-06-14', 'Osnabrück', 'Niedersachsen'],
  merz:        ['Friedrich', 'Merz', '1955-11-11', 'Brilon', 'Nordrhein-Westfalen'],
  heuss:       ['Theodor', 'Heuss', '1884-01-31', 'Brackenheim', 'Baden-Württemberg'],
  luebke:      ['Heinrich', 'Lübke', '1894-10-14', 'Enkhausen (Sundern)', 'Nordrhein-Westfalen'],
  heinemann:   ['Gustav', 'Heinemann', '1899-07-23', 'Schwelm', 'Nordrhein-Westfalen'],
  scheel:      ['Walter', 'Scheel', '1919-07-08', 'Solingen', 'Nordrhein-Westfalen'],
  carstens:    ['Karl', 'Carstens', '1914-12-14', 'Bremen', 'Bremen'],
  weizsaecker: ['Richard', 'von Weizsäcker', '1920-04-15', 'Stuttgart', 'Baden-Württemberg'],
  herzog:      ['Roman', 'Herzog', '1934-04-05', 'Landshut', 'Bayern'],
  rau:         ['Johannes', 'Rau', '1931-01-16', 'Wuppertal', 'Nordrhein-Westfalen'],
  koehler:     ['Horst', 'Köhler', '1943-02-22', 'Skierbieszów (heute Polen)', 'Ausland'],
  wulff:       ['Christian', 'Wulff', '1959-06-19', 'Osnabrück', 'Niedersachsen'],
  gauck:       ['Joachim', 'Gauck', '1940-01-24', 'Rostock', 'Mecklenburg-Vorpommern'],
  steinmeier:  ['Frank-Walter', 'Steinmeier', '1956-01-05', 'Detmold', 'Nordrhein-Westfalen']
};

/* Amtszeiten: [id, Reihe, Nr., Person, von, bis (null = im Amt), Partei, Titel/Abweichung, Abschnitt, Fakten] */
const TERMS_RAW = [
  // ── Weimar: Reichskanzler
  ['rk1', 'rk', 1, 'scheidemann', '1919-02-13', '1919-06-20', 'SPD', 'Reichsministerpräsident', 'wk', [
    'Rief am 9. November 1918 vom Reichstagsgebäude aus die Republik aus.',
    'Führte die erste Regierung der Weimarer Koalition aus SPD, Zentrum und DDP.',
    'Trat zurück, weil er die Unterzeichnung des Versailler Vertrags ablehnte.'
  ]],
  ['rk2', 'rk', 2, 'bauer', '1919-06-21', '1920-03-26', 'SPD', 'Reichsministerpräsident, ab August 1919 Reichskanzler', 'wk', [
    'Seine Regierung unterzeichnete im Juni 1919 den Versailler Vertrag.',
    'Mit Inkrafttreten der Weimarer Verfassung im August 1919 trug er als Erster den Titel „Reichskanzler“ der Republik.',
    'Seine Regierung zerbrach im März 1920 nach dem Kapp-Putsch.'
  ]],
  ['rk3', 'rk', 3, 'mueller', '1920-03-27', '1920-06-21', 'SPD', null, 'wk', [
    'Hatte als Außenminister 1919 in Versailles den Friedensvertrag unterzeichnet.',
    'Seine erste Regierung hielt nur knapp drei Monate.',
    'Nach der Reichstagswahl im Juni 1920 hatte die Weimarer Koalition keine Mehrheit mehr.'
  ]],
  ['rk4', 'rk', 4, 'fehrenbach', '1920-06-25', '1921-05-04', 'Zentrum', null, 'wk', [
    'War zuvor Präsident der Weimarer Nationalversammlung.',
    'Mit 68 Jahren der älteste Reichskanzler der Weimarer Republik bei Amtsantritt.',
    'Trat im Mai 1921 im Streit um das Londoner Reparationsultimatum zurück.'
  ]],
  ['rk5', 'rk', 5, 'wirth', '1921-05-10', '1922-11-14', 'Zentrum', null, 'wk', [
    'Verfolgte gegenüber den Alliierten die sogenannte Erfüllungspolitik.',
    'In seiner Amtszeit wurde Außenminister Walther Rathenau ermordet (Juni 1922).',
    'Seine Regierung schloss 1922 den Vertrag von Rapallo mit Sowjetrussland.',
    'Mit 41 Jahren der jüngste Reichskanzler der Weimarer Republik.'
  ]],
  ['rk6', 'rk', 6, 'cuno', '1922-11-22', '1923-08-12', 'parteilos', null, 'wk', [
    'War vorher Generaldirektor der Reederei HAPAG.',
    'Rief nach der französisch-belgischen Ruhrbesetzung 1923 zum passiven Widerstand auf.',
    'In seiner Amtszeit geriet die Inflation völlig außer Kontrolle.'
  ]],
  ['rk7', 'rk', 7, 'stresemann', '1923-08-13', '1923-11-23', 'DVP', null, 'wk', [
    'Brach den passiven Widerstand im Ruhrgebiet ab.',
    'Unter seiner Regierung wurde im November 1923 die Rentenmark eingeführt.',
    'Verlor als erster Reichskanzler eine Vertrauensabstimmung im Reichstag.',
    'Erhielt 1926 als Außenminister den Friedensnobelpreis.'
  ]],
  ['rk8', 'rk', 8, 'marx', '1923-11-30', '1925-01-15', 'Zentrum', null, 'wk', [
    'Regierte zur Stabilisierung der Währung zeitweise mit einem Ermächtigungsgesetz (Dezember 1923).',
    'Seine Regierung nahm 1924 den Dawes-Plan zur Neuregelung der Reparationen an.',
    'Der Kölner Jurist war Richter, bevor er Regierungschef wurde.'
  ]],
  ['rk9', 'rk', 9, 'luther', '1925-01-15', '1926-05-12', 'parteilos', null, 'wk', [
    'Hatte als Finanzminister die Einführung der Rentenmark mitgetragen.',
    'Unterzeichnete im Dezember 1925 die Verträge von Locarno.',
    'Stürzte 1926 über den Flaggenstreit.',
    'Wurde später Präsident der Reichsbank (1930–1933).'
  ]],
  ['rk10', 'rk', 10, 'marx', '1926-05-17', '1928-06-12', 'Zentrum', null, 'wk', [
    'Kehrte nach Luthers Sturz ins Amt zurück und führte zwei weitere Kabinette.',
    'In dieser Amtszeit trat Deutschland im September 1926 dem Völkerbund bei.',
    'Hatte 1925 die Reichspräsidentenwahl knapp gegen Hindenburg verloren.'
  ]],
  ['rk11', 'rk', 11, 'mueller', '1928-06-28', '1930-03-27', 'SPD', null, 'wk', [
    'Führte eine Große Koalition von der SPD bis zur DVP.',
    'Seine Regierung stimmte dem Young-Plan zu.',
    'Zerbrach im März 1930 am Streit um die Arbeitslosenversicherung – die letzte parlamentarische Mehrheitsregierung der Republik.'
  ]],
  ['rk12', 'rk', 12, 'bruening', '1930-03-30', '1932-05-30', 'Zentrum', null, 'wk', [
    'Erster Kanzler eines Präsidialkabinetts, gestützt auf Notverordnungen nach Artikel 48.',
    'Verfolgte in der Weltwirtschaftskrise eine harte Spar- und Deflationspolitik.',
    'Nach der Auflösung des Reichstags 1930 wurde die NSDAP bei der Neuwahl zweitstärkste Kraft.'
  ]],
  ['rk13', 'rk', 13, 'papen', '1932-06-01', '1932-12-03', 'parteilos', null, 'wk', [
    'Trat kurz nach Amtsantritt aus dem Zentrum aus, um einem Ausschluss zuvorzukommen.',
    'Setzte mit dem „Preußenschlag“ am 20. Juli 1932 die preußische Regierung ab.',
    'Wurde im Januar 1933 Vizekanzler unter Hitler.'
  ]],
  ['rk14', 'rk', 14, 'schleicher', '1932-12-03', '1933-01-28', 'parteilos', null, 'wk', [
    'General und vorher Reichswehrminister.',
    'Versuchte vergeblich, die NSDAP mit einer „Querfront“ zu spalten.',
    'Wurde 1934 im Zuge der Morde um den sogenannten Röhm-Putsch erschossen.'
  ]],
  // ── NS-Zeit
  ['rk15', 'rk', 15, 'hitler', '1933-01-30', '1945-04-30', 'NSDAP', null, 'ns', [
    'Wurde am 30. Januar 1933 von Reichspräsident Hindenburg zum Reichskanzler ernannt.',
    'Das Ermächtigungsgesetz vom März 1933 setzte die Weimarer Verfassung faktisch außer Kraft und begründete die Diktatur.',
    'Vereinigte nach Hindenburgs Tod 1934 die Ämter von Reichspräsident und Reichskanzler als „Führer und Reichskanzler“.',
    'Verantwortlich für den Zweiten Weltkrieg und den Holocaust; nahm sich am 30. April 1945 in Berlin das Leben.'
  ]],
  ['rk16', 'rk', 16, 'goebbels', '1945-04-30', '1945-05-01', 'NSDAP', null, 'ns', [
    'War seit 1933 Reichsminister für Volksaufklärung und Propaganda.',
    'Wurde in Hitlers Testament zum Reichskanzler bestimmt und amtierte nur einen Tag.',
    'Nahm sich am 1. Mai 1945 im Bunker der Reichskanzlei das Leben.'
  ]],
  ['rk17', 'rk', 17, 'krosigk', '1945-05-02', '1945-05-23', 'NSDAP', 'Leitender Minister', 'ns', [
    'War seit 1932 ohne Unterbrechung Reichsfinanzminister.',
    'Leitete als „Leitender Minister“ die geschäftsführende Reichsregierung in Flensburg.',
    'Die Regierung wurde am 23. Mai 1945 von britischen Truppen verhaftet.',
    'Wurde 1949 im Wilhelmstraßen-Prozess zu Haft verurteilt.'
  ]],
  ['rp3', 'rp', 3, 'doenitz', '1945-04-30', '1945-05-23', 'NSDAP', null, 'ns', [
    'Großadmiral und Oberbefehlshaber der Kriegsmarine.',
    'Wurde in Hitlers Testament zum Reichspräsidenten bestimmt.',
    'In seiner Amtszeit kapitulierte die Wehrmacht bedingungslos (8. Mai 1945).',
    'Wurde in Nürnberg zu zehn Jahren Haft verurteilt.'
  ]],
  // ── Weimar: Reichspräsidenten
  ['rp1', 'rp', 1, 'ebert', '1919-02-11', '1925-02-28', 'SPD', null, 'wp', [
    'Wurde von der Nationalversammlung in Weimar zum ersten Reichspräsidenten gewählt.',
    'War vorher Vorsitzender des Rats der Volksbeauftragten.',
    'Seine Amtszeit wurde 1922 durch den Reichstag ohne Volkswahl verlängert.',
    'Starb im Februar 1925 im Amt, mit nur 54 Jahren.'
  ]],
  ['rp2', 'rp', 2, 'hindenburg', '1925-05-12', '1934-08-02', 'parteilos', null, 'wp', [
    'Generalfeldmarschall im Ersten Weltkrieg, gefeiert als „Sieger von Tannenberg“.',
    'Wurde 1925 vom Volk gewählt und 1932 im zweiten Wahlgang gegen Hitler wiedergewählt.',
    'Ernannte am 30. Januar 1933 Hitler zum Reichskanzler.',
    'Starb im August 1934 im Amt, mit 86 Jahren.'
  ]],
  // ── DDR: Staatsoberhäupter
  ['ds1', 'dso', 1, 'pieck', '1949-10-11', '1960-09-07', 'SED', 'Präsident der DDR', 'ds', [
    'Einziger Präsident der DDR; nach seinem Tod wurde das Amt abgeschafft.',
    'Führte ab 1946 gemeinsam mit Otto Grotewohl die SED als Vorsitzender.',
    'Verbrachte die NS-Zeit im Exil, vor allem in Moskau.'
  ]],
  ['ds2', 'dso', 2, 'ulbricht', '1960-09-12', '1973-08-01', 'SED', 'Vorsitzender des Staatsrats', 'ds', [
    'Erster Vorsitzender des neu geschaffenen Staatsrats, eines kollektiven Staatsoberhaupts.',
    'Im Juni 1961 sagte er: „Niemand hat die Absicht, eine Mauer zu errichten.“',
    'Blieb nach dem Verlust der Parteiführung 1971 bis zu seinem Tod Staatsratsvorsitzender.'
  ]],
  ['ds3', 'dso', 3, 'stoph', '1973-10-03', '1976-10-29', 'SED', 'Vorsitzender des Staatsrats', 'ds', [
    'Übernahm den Staatsratsvorsitz nach Ulbrichts Tod.',
    'War zuvor der erste Verteidigungsminister der DDR (1956–1960).',
    'Wechselte 1976 zurück an die Spitze des Ministerrats, als Honecker den Staatsrat übernahm.'
  ]],
  ['ds4', 'dso', 4, 'honecker', '1976-10-29', '1989-10-18', 'SED', 'Vorsitzender des Staatsrats', 'ds', [
    'Vereinte ab 1976 Partei- und Staatsführung in einer Person.',
    'Besuchte 1987 als erstes DDR-Staatsoberhaupt offiziell die Bundesrepublik.',
    'Wurde im Oktober 1989, wenige Tage nach dem 40. Jahrestag der DDR, gestürzt.'
  ]],
  ['ds5', 'dso', 5, 'krenz', '1989-10-24', '1989-12-06', 'SED', 'Vorsitzender des Staatsrats', 'ds', [
    'In seine kurze Amtszeit fiel die Öffnung der Mauer am 9. November 1989.',
    'Kündigte im Oktober 1989 als neuer SED-Chef eine „Wende“ an.',
    'Gab nach rund sechs Wochen alle Staatsämter auf.'
  ]],
  ['ds6', 'dso', 6, 'gerlach', '1989-12-06', '1990-04-05', 'LDPD', 'Vorsitzender des Staatsrats', 'ds', [
    'Übernahm nach dem Rücktritt von Krenz als stellvertretender Vorsitzender die Leitung des Staatsrats.',
    'Als Vorsitzender der Blockpartei LDPD der erste Nicht-SED-Politiker an der Spitze des Staatsrats.',
    'Letzter Vorsitzender des Staatsrats; das Gremium wurde im April 1990 abgeschafft.'
  ]],
  ['ds7', 'dso', 7, 'bergmann', '1990-04-05', '1990-10-02', 'CDU', 'Präsidentin der Volkskammer', 'ds', [
    'Als Präsidentin der ersten frei gewählten Volkskammer zugleich Staatsoberhaupt der DDR.',
    'Erste Frau an der Spitze eines deutschen Staates.',
    'Die Lungenfachärztin aus Ost-Berlin wurde nach der Einheit Bundesministerin für besondere Aufgaben.'
  ]],
  // ── DDR: Regierungschefs
  ['dr1', 'drc', 1, 'grotewohl', '1949-10-12', '1964-09-21', 'SED', 'Ministerpräsident, ab 1958 Vorsitzender des Ministerrats', 'dr', [
    'Hatte als SPD-Vorsitzender in der sowjetischen Zone 1946 die Vereinigung mit der KPD zur SED mitbetrieben.',
    'Unterzeichnete 1950 das Görlitzer Abkommen zur Oder-Neiße-Grenze mit Polen.',
    'Starb 1964 im Amt; wegen seiner Krankheit führte Stoph die Geschäfte schon ab 1960.'
  ]],
  ['dr2', 'drc', 2, 'stoph', '1964-09-24', '1973-10-03', 'SED', 'Vorsitzender des Ministerrats', 'dr', [
    'Traf 1970 in Erfurt und Kassel Bundeskanzler Willy Brandt – die ersten deutsch-deutschen Gipfeltreffen.',
    'Wurde nach Grotewohls Tod von der Volkskammer zum Regierungschef bestellt.',
    'Wechselte 1973 nach Ulbrichts Tod an die Spitze des Staatsrats.'
  ]],
  ['dr3', 'drc', 3, 'sindermann', '1973-10-03', '1976-10-29', 'SED', 'Vorsitzender des Ministerrats', 'dr', [
    'Saß in der NS-Zeit als Kommunist jahrelang in Zuchthaus und Konzentrationslagern.',
    'Galt in der Wirtschaftspolitik als vergleichsweise reformbereit; Honecker ersetzte ihn wieder durch Stoph.',
    'Wurde danach Präsident der Volkskammer (1976–1989).'
  ]],
  ['dr4', 'drc', 4, 'stoph', '1976-10-29', '1989-11-13', 'SED', 'Vorsitzender des Ministerrats', 'dr', [
    'Kehrte 1976 an die Spitze des Ministerrats zurück.',
    'Beteiligte sich im Oktober 1989 am Sturz Honeckers.',
    'Trat am 7. November 1989 mit der gesamten Regierung zurück.'
  ]],
  ['dr5', 'drc', 5, 'modrow', '1989-11-13', '1990-04-12', 'SED', 'Vorsitzender des Ministerrats', 'dr', [
    'War zuvor SED-Bezirkschef in Dresden und galt als Reformer.',
    'Nahm ab Februar 1990 Vertreter des Runden Tisches als Minister in seine Regierung auf.',
    'Legte Anfang 1990 das Konzept „Deutschland, einig Vaterland“ für eine Vertragsgemeinschaft vor.'
  ]],
  ['dr6', 'drc', 6, 'maiziere', '1990-04-12', '1990-10-02', 'CDU', 'Ministerpräsident', 'dr', [
    'Einziger frei gewählter Regierungschef der DDR.',
    'Seine Regierung verhandelte Währungsunion und Einigungsvertrag mit der Bundesrepublik.',
    'War ursprünglich Berufsmusiker (Bratsche) und später Rechtsanwalt.'
  ]],
  // ── DDR: SED-Chefs
  ['sd1', 'sed', 1, 'ulbricht', '1950-07-25', '1971-05-03', 'SED', 'Generalsekretär, ab 1953 Erster Sekretär des ZK', 'sd', [
    'Kam im April 1945 mit der „Gruppe Ulbricht“ aus Moskau nach Deutschland zurück.',
    'Unter ihm beschloss die SED 1952 den „planmäßigen Aufbau des Sozialismus“.',
    'Wurde 1971 mit Rückendeckung aus Moskau von Honecker abgelöst.'
  ]],
  ['sd2', 'sed', 2, 'honecker', '1971-05-03', '1989-10-18', 'SED', 'Erster Sekretär, ab 1976 Generalsekretär des ZK', 'sd', [
    'Organisierte 1961 als ZK-Sekretär für Sicherheitsfragen den Mauerbau.',
    'Verkündete die „Einheit von Wirtschafts- und Sozialpolitik“.',
    'War 1946 Mitgründer und erster Vorsitzender der FDJ.'
  ]],
  ['sd3', 'sed', 3, 'krenz', '1989-10-18', '1989-12-03', 'SED', 'Generalsekretär des ZK', 'sd', [
    'War jüngstes Mitglied des Politbüros und galt als Honeckers Kronprinz.',
    'Führte zuvor die FDJ (1974–1983).',
    'Verlor die Parteiführung, als Politbüro und ZK am 3. Dezember 1989 geschlossen zurücktraten.',
    'Wurde 1997 wegen der Toten an der Mauer zu sechseinhalb Jahren Haft verurteilt.'
  ]],
  // ── BRD: Bundeskanzler
  ['bk1', 'bk', 1, 'adenauer', '1949-09-15', '1963-10-15', 'CDU', null, 'bk', [
    'Mit 73 Jahren bei Amtsantritt der älteste Bundeskanzler.',
    'Wurde 1949 mit nur einer Stimme Mehrheit gewählt – seiner eigenen.',
    'Erreichte 1955 in Moskau die Freilassung der letzten Kriegsgefangenen.',
    'Unterzeichnete 1963 mit Charles de Gaulle den Élysée-Vertrag.'
  ]],
  ['bk2', 'bk', 2, 'erhard', '1963-10-16', '1966-11-30', 'CDU', null, 'bk', [
    'Gilt als „Vater des Wirtschaftswunders“ und der Sozialen Marktwirtschaft.',
    'War 14 Jahre lang Wirtschaftsminister unter Adenauer.',
    'Seine Regierung zerbrach 1966, als die FDP-Minister die Koalition verließen.'
  ]],
  ['bk3', 'bk', 3, 'kiesinger', '1966-12-01', '1969-10-21', 'CDU', null, 'bk', [
    'Führte die erste Große Koalition aus CDU/CSU und SPD.',
    'War vorher Ministerpräsident von Baden-Württemberg.',
    'Wurde 1968 wegen seiner früheren NSDAP-Mitgliedschaft von Beate Klarsfeld öffentlich geohrfeigt.'
  ]],
  ['bk4', 'bk', 4, 'brandt', '1969-10-21', '1974-05-07', 'SPD', null, 'bk', [
    'Erster Bundeskanzler aus der SPD.',
    'Kniete 1970 in Warschau vor dem Ehrenmal für die Opfer des Ghetto-Aufstands nieder.',
    'Erhielt 1971 für seine Ostpolitik den Friedensnobelpreis.',
    'Trat 1974 zurück, nachdem sein Referent Günter Guillaume als DDR-Spion enttarnt worden war.'
  ]],
  ['bk5', 'bk', 5, 'schmidt', '1974-05-16', '1982-10-01', 'SPD', null, 'bk', [
    'Hatte sich als Hamburger Innensenator bei der Sturmflut 1962 einen Namen gemacht.',
    'Blieb im „Deutschen Herbst“ 1977 gegenüber den Forderungen der RAF hart.',
    'Trieb den NATO-Doppelbeschluss maßgeblich mit voran.',
    'Wurde 1982 als erster Bundeskanzler durch ein konstruktives Misstrauensvotum abgelöst.'
  ]],
  ['bk6', 'bk', 6, 'kohl', '1982-10-01', '1998-10-27', 'CDU', null, 'bk', [
    'Kam durch das erste erfolgreiche konstruktive Misstrauensvotum ins Amt.',
    'Mit gut 16 Jahren der am längsten amtierende Bundeskanzler.',
    'Gilt als „Kanzler der Einheit“ (1990).',
    'Trieb gemeinsam mit Frankreich den Vertrag von Maastricht und den Euro voran.'
  ]],
  ['bk7', 'bk', 7, 'schroeder', '1998-10-27', '2005-11-22', 'SPD', null, 'bk', [
    'Führte die erste rot-grüne Bundesregierung.',
    'Setzte mit der Agenda 2010 die Hartz-Reformen am Arbeitsmarkt durch.',
    'Lehnte 2003 eine deutsche Beteiligung am Irakkrieg ab.'
  ]],
  ['bk8', 'bk', 8, 'merkel', '2005-11-22', '2021-12-08', 'CDU', null, 'bk', [
    'Erste Frau im Amt des Bundeskanzlers.',
    'Wuchs in der DDR auf und ist promovierte Physikerin.',
    'Prägte 2015 in der Flüchtlingskrise den Satz „Wir schaffen das“.',
    'Amtierte 16 Jahre – nur wenige Tage kürzer als Helmut Kohl.'
  ]],
  ['bk9', 'bk', 9, 'scholz', '2021-12-08', '2025-05-06', 'SPD', null, 'bk', [
    'Führte die erste Ampelkoalition aus SPD, Grünen und FDP im Bund.',
    'Rief nach dem russischen Angriff auf die Ukraine 2022 eine „Zeitenwende“ aus.',
    'Nach dem Bruch der Koalition im November 2024 kam es zur vorgezogenen Bundestagswahl im Februar 2025.',
    'War vorher Erster Bürgermeister von Hamburg und Bundesfinanzminister.'
  ]],
  ['bk10', 'bk', 10, 'merz', '2025-05-06', null, 'CDU', null, 'bk', [
    'Scheiterte als erster Kanzlerkandidat im ersten Wahlgang im Bundestag und wurde im zweiten gewählt.',
    'Führt eine Koalition aus CDU/CSU und SPD.',
    'Hatte sich 2009 aus der Politik zurückgezogen und kehrte 2018 zurück.'
  ]],
  // ── BRD: Bundespräsidenten
  ['bp1', 'bp', 1, 'heuss', '1949-09-12', '1959-09-12', 'FDP', null, 'bp', [
    'Erster Bundespräsident und Mitglied des Parlamentarischen Rates.',
    'Hatte 1933 als Reichstagsabgeordneter dem Ermächtigungsgesetz zugestimmt.',
    'Wurde im Volksmund liebevoll „Papa Heuss“ genannt.'
  ]],
  ['bp2', 'bp', 2, 'luebke', '1959-09-13', '1969-06-30', 'CDU', null, 'bp', [
    'War zuvor Bundeslandwirtschaftsminister.',
    'Trat vorzeitig zum 30. Juni 1969 zurück; deshalb begannen die folgenden Amtszeiten bis 2004 jeweils am 1. Juli.',
    'Unternahm viele Staatsbesuche nach Afrika, Asien und Lateinamerika.'
  ]],
  ['bp3', 'bp', 3, 'heinemann', '1969-07-01', '1974-06-30', 'SPD', null, 'bp', [
    'Erster Bundespräsident aus der SPD.',
    'War 1950 als Innenminister unter Adenauer aus Protest gegen die Wiederbewaffnung zurückgetreten.',
    'Verstand sich als „Bürgerpräsident“.'
  ]],
  ['bp4', 'bp', 4, 'scheel', '1974-07-01', '1979-06-30', 'FDP', null, 'bp', [
    'Hatte als Außenminister unter Brandt die Ostpolitik mitgestaltet.',
    'Führte nach Brandts Rücktritt 1974 kurzzeitig kommissarisch die Bundesregierung.',
    'Landete 1973 mit dem Volkslied „Hoch auf dem gelben Wagen“ in der Hitparade.'
  ]],
  ['bp5', 'bp', 5, 'carstens', '1979-07-01', '1984-06-30', 'CDU', null, 'bp', [
    'War zuvor Präsident des Deutschen Bundestages.',
    'Durchwanderte als Bundespräsident in Etappen ganz Deutschland zu Fuß.',
    'Löste 1983 nach Kohls Vertrauensfrage den Bundestag auf.'
  ]],
  ['bp6', 'bp', 6, 'weizsaecker', '1984-07-01', '1994-06-30', 'CDU', null, 'bp', [
    'Nannte den 8. Mai 1945 in seiner Rede von 1985 einen „Tag der Befreiung“.',
    'Erster Bundespräsident des vereinten Deutschlands.',
    'War vorher Regierender Bürgermeister von West-Berlin.'
  ]],
  ['bp7', 'bp', 7, 'herzog', '1994-07-01', '1999-06-30', 'CDU', null, 'bp', [
    'War vorher Präsident des Bundesverfassungsgerichts.',
    'Forderte 1997 in der „Ruck-Rede“ mutige Reformen.',
    'Führte 1996 den 27. Januar als Gedenktag für die Opfer des Nationalsozialismus ein.'
  ]],
  ['bp8', 'bp', 8, 'rau', '1999-07-01', '2004-06-30', 'SPD', null, 'bp', [
    'Sprach im Jahr 2000 als erster Bundespräsident auf Deutsch vor der Knesset.',
    'War 20 Jahre lang Ministerpräsident von Nordrhein-Westfalen.',
    'Sein Leitspruch lautete „Versöhnen statt spalten“.'
  ]],
  ['bp9', 'bp', 9, 'koehler', '2004-07-01', '2010-05-31', 'CDU', null, 'bp', [
    'War zuvor geschäftsführender Direktor des Internationalen Währungsfonds.',
    'Trat 2010 nach Kritik an Äußerungen zu Bundeswehreinsätzen mit sofortiger Wirkung zurück.',
    'Wurde 1943 im besetzten Polen geboren.'
  ]],
  ['bp10', 'bp', 10, 'wulff', '2010-06-30', '2012-02-17', 'CDU', null, 'bp', [
    'Mit 51 Jahren der jüngste Bundespräsident bei Amtsantritt.',
    'Sagte 2010: „Der Islam gehört inzwischen auch zu Deutschland.“',
    'Trat 2012 nach Vorwürfen der Vorteilsannahme zurück und wurde 2014 freigesprochen.',
    'War vorher Ministerpräsident von Niedersachsen.'
  ]],
  ['bp11', 'bp', 11, 'gauck', '2012-03-18', '2017-03-18', 'parteilos', null, 'bp', [
    'Erster parteiloser Bundespräsident.',
    'Evangelischer Pastor aus Rostock und Bürgerrechtler in der DDR.',
    'Leitete nach 1990 die Behörde für die Stasi-Unterlagen („Gauck-Behörde“).'
  ]],
  ['bp12', 'bp', 12, 'steinmeier', '2017-03-19', null, 'SPD', null, 'bp', [
    'War zweimal Außenminister und unter Schröder Chef des Kanzleramts.',
    'Wurde 2022 wiedergewählt; seine zweite Amtszeit endet am 18. März 2027.',
    'Spendete 2010 seiner Frau eine Niere.'
  ]]
];

/* Ereignisse für den Zeitstrahl */
const EVENTS = [
  ['1918-11-09', 'Ausrufung der Republik'],
  ['1919-08-14', 'Weimarer Verfassung tritt in Kraft'],
  ['1923-11-09', 'Hitlerputsch in München; Höhepunkt der Inflation'],
  ['1925-12-01', 'Verträge von Locarno unterzeichnet'],
  ['1929-10-25', 'Börsenkrach – Weltwirtschaftskrise'],
  ['1933-01-30', 'Hitler wird Reichskanzler'],
  ['1933-03-24', 'Ermächtigungsgesetz in Kraft'],
  ['1939-09-01', 'Überfall auf Polen – Beginn des Zweiten Weltkriegs'],
  ['1945-05-08', 'Bedingungslose Kapitulation'],
  ['1945-06-05', 'Alliierte übernehmen die Regierungsgewalt'],
  ['1948-06-20', 'Währungsreform in den Westzonen'],
  ['1948-06-24', 'Beginn der Berlin-Blockade'],
  ['1949-05-23', 'Grundgesetz verkündet'],
  ['1949-10-07', 'Gründung der DDR'],
  ['1953-06-17', 'Volksaufstand in der DDR'],
  ['1955-05-05', 'Bundesrepublik wird weitgehend souverän'],
  ['1961-08-13', 'Bau der Berliner Mauer'],
  ['1972-12-21', 'Grundlagenvertrag BRD–DDR'],
  ['1973-09-18', 'Beide deutsche Staaten treten der UNO bei'],
  ['1989-11-09', 'Fall der Mauer'],
  ['1990-03-18', 'Erste freie Volkskammerwahl'],
  ['1990-10-03', 'Deutsche Einheit'],
  ['1991-06-20', 'Bundestag beschließt Umzug nach Berlin'],
  ['2002-01-01', 'Euro-Bargeld eingeführt'],
  ['2020-03-22', 'Corona-Pandemie: bundesweite Kontaktbeschränkungen'],
  ['2022-02-24', 'Russland überfällt die Ukraine']
];

/* Kurioses für die Statistik */
const TRIVIA = [
  'Hitler wurde in Österreich geboren, Köhler im besetzten Polen, Hindenburg in Posen – nicht jeder Amtsinhaber kam auf heutigem deutschem Boden zur Welt.',
  'Goebbels war nur einen Tag Reichskanzler – die kürzeste Amtszeit in dieser App.',
  'Kohl und Merkel regierten beide rund 16 Jahre; Kohl liegt nur wenige Tage vorn.',
  'Willi Stoph war zweimal Regierungschef und dazwischen Staatsoberhaupt der DDR.',
  'Wilhelm Marx und Hermann Müller waren jeweils zweimal Reichskanzler.',
  'Walter Scheel führte 1974 neun Tage lang kommissarisch die Bundesregierung – er zählt hier nicht als Kanzler.',
  'Sabine Bergmann-Pohl war 1990 als Volkskammerpräsidentin das erste weibliche Staatsoberhaupt eines deutschen Staates.',
  'Ulbricht, Honecker und Krenz führten zeitweise gleichzeitig Partei und Staat.'
];
