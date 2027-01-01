// Anleitungen zu allen Übungen: woran du das Gerät erkennst, Einstellung, Ausführung, häufige Fehler.

// Eigene Übungen aus dem Startplan sind typische Geräte und nutzen deren Anleitung.
const ALIAS = {
  u_brustpresse_weiss: 'brustpresse',
  u_brustpresse_schwarz: 'brustpresse',
  u_pulldown: 'latzug',
  u_fly: 'butterfly',
  u_rudern: 'rudern_maschine',
  u_abdominal: 'bauchmaschine',
  u_hyper: 'hyperextension',
  u_bizeps: 'bizepscurl_maschine',
  u_trizeps: 'trizeps_maschine',
};

// Weitere übliche Namen für selbst angelegte Übungen
const NAMES = {
  'chest press': 'brustpresse', 'brustpresse weiß': 'brustpresse', 'brustpresse schwarz': 'brustpresse',
  fly: 'butterfly', flys: 'butterfly', 'pec deck': 'butterfly', 'bench press': 'bankdruecken',
  pulldown: 'latzug', 'lat pulldown': 'latzug', latziehen: 'latzug', rudern: 'rudern_maschine',
  'shoulder press': 'schulterpresse', 'leg press': 'beinpresse', 'leg extension': 'beinstrecker', 'leg curl': 'beinbeuger',
  squat: 'kniebeuge', abduktoren: 'abduktor', adduktoren: 'adduktor', bizeps: 'bizepscurl_maschine', trizeps: 'trizeps_maschine',
  'hack squat': 'hackenschmidt', hackenschmidt: 'hackenschmidt', multipresse: 'multipresse_kniebeuge', 'glute kickback': 'gesaessmaschine',
  'seitheben am kabel': 'seitheben_kabel', rumpfrotation: 'rumpfrotation', 'torso rotation': 'rumpfrotation', schrägbrustpresse: 'schraegbrustpresse',
  abdominal: 'bauchmaschine', 'hyper extension': 'hyperextension', rückenstrecker: 'rueckenstrecker',
};

const INFO = {
  brustpresse: {
    look: 'Sitz mit senkrechtem Rückenpolster. Zwei Griffe stehen links und rechts auf Brusthöhe nach vorn. Gewichtsblock hinter oder neben dem Sitz.',
    setup: ['Sitz so hoch, dass die Griffe auf Höhe der mittleren Brust sind', 'Rücken und Kopf am Polster, Füße fest am Boden'],
    steps: ['Schulterblätter nach hinten und unten ziehen, Brust heben', 'Griffe gleichmäßig nach vorn drücken, bis die Arme fast gestreckt sind', 'Langsam zurück, bis du eine leichte Dehnung in der Brust spürst'],
    errors: ['Schultern wandern nach vorn oder zu den Ohren', 'Ellenbogen auf Schulterhöhe statt etwas tiefer', 'Gewicht am Ende aufsetzen lassen'],
  },
  butterfly: {
    look: 'Sitz mit Rückenpolster. Zwei lange Hebelarme schwingen seitlich nach vorn und treffen sich vor der Brust. Oft auch für Reverse Butterfly nutzbar.',
    setup: ['Sitz so hoch, dass die Hände auf Brusthöhe sind', 'Startposition der Arme so wählen, dass die Brust leicht gedehnt ist, aber nichts zieht', 'Modell mit Armpolstern: Unterarme an die Polster, Ellenbogen etwa 90 Grad gebeugt'],
    steps: ['Schulterblätter zusammen, Brust raus. Mit Griffen die Ellenbogen leicht gebeugt halten, mit Armpolstern über die Ellenbogen drücken', 'Arme in weitem Bogen vor der Brust zusammenführen', 'Kurz halten, dann langsam öffnen'],
    errors: ['Arme beugen und strecken, statt sie im Bogen zu führen', 'Zu weit nach hinten öffnen', 'Rücken löst sich vom Polster'],
  },
  bankdruecken: {
    look: 'Flache Bank unter einer Langhantel, die auf zwei Ablagen liegt.',
    setup: ['Augen unter der Stange, Füße fest am Boden', 'Griff etwas weiter als schulterbreit, Daumen um die Stange', 'Sicherung einstellen oder jemanden zum Sichern bitten'],
    steps: ['Schulterblätter zusammenziehen, Stange über die Schultern heben', 'Kontrolliert zur unteren Brust senken, Ellenbogen etwa 45 bis 70 Grad vom Körper', 'Kräftig nach oben drücken, ohne dass sich das Gesäß hebt'],
    errors: ['Stange auf der Brust abfedern', 'Ellenbogen ganz nach außen', 'Ohne Sicherung bis zum Versagen'],
  },
  schraegbank_kh: {
    look: 'Bank mit schräg gestellter Lehne im Freihantelbereich, dazu zwei Kurzhanteln.',
    setup: ['Lehne auf etwa 30 Grad stellen', 'Hanteln auf die Oberschenkel stellen und beim Zurücklehnen mit hochnehmen'],
    steps: ['Schulterblätter zusammen, Hanteln über der oberen Brust', 'Langsam seitlich neben die Brust senken', 'Nach oben drücken, ohne die Hanteln aneinander zu schlagen'],
    errors: ['Lehne zu steil, dann arbeitet vor allem die Schulter', 'Starkes Hohlkreuz', 'Zu schnelles Absenken'],
  },
  kabel_crossover: {
    look: 'Großer Kabelturm mit zwei Säulen und je einem Griff links und rechts. Du stehst in der Mitte.',
    setup: ['Beide Rollen auf gleiche Höhe, für den Anfang über Schulterhöhe', 'Ein Schritt vor die Säulen, Schrittstellung, Oberkörper leicht vorgebeugt'],
    steps: ['Ellenbogen leicht gebeugt halten', 'Hände in weitem Bogen vor dem Körper zusammenführen', 'Langsam öffnen, bis die Brust gedehnt ist'],
    errors: ['Drücken statt im Bogen führen', 'Mit dem Oberkörper Schwung holen', 'Schultern nach vorn fallen lassen'],
  },
  latzug: {
    look: 'Sitz vor einem hohen Turm. Oben hängt eine breite Stange an einem Kabel, über den Oberschenkeln liegt ein Rollenpolster.',
    setup: ['Polster so einstellen, dass die Oberschenkel fest darunter klemmen', 'Stange etwas weiter als schulterbreit greifen'],
    steps: ['Brust heben, Oberkörper ganz leicht zurücklehnen', 'Erst die Schulterblätter nach unten ziehen, dann die Ellenbogen', 'Stange vor dem Gesicht zur oberen Brust ziehen', 'Langsam nach oben, bis die Arme fast gestreckt sind'],
    errors: ['Mit dem Oberkörper Schwung holen', 'Stange hinter den Nacken ziehen', 'Nur mit den Armen ziehen'],
  },
  rudern_maschine: {
    look: 'Sitz mit einem Polster vor der Brust. Zwei Griffe liegen vor dir und werden zum Körper gezogen.',
    setup: ['Sitz so hoch, dass die Griffe auf Höhe des unteren Brustkorbs sind', 'Brustpolster so, dass du die Griffe mit gestreckten Armen gerade erreichst'],
    steps: ['Brust ans Polster, Rücken gerade', 'Ellenbogen nah am Körper nach hinten ziehen', 'Schulterblätter zusammenziehen und kurz halten', 'Langsam nach vorn, Schulterblätter mitgehen lassen'],
    errors: ['Brust löst sich vom Polster', 'Schultern zu den Ohren ziehen', 'Ruckartig ziehen'],
  },
  rudern_kabel: {
    look: 'Lange flache Bank vor einem tiefen Kabelzug, vorn zwei Fußplatten. Meist mit einem engen Doppelgriff.',
    setup: ['Füße auf die Platten, Knie leicht gebeugt', 'Griff mit geradem Rücken holen'],
    steps: ['Aufrecht sitzen, Brust raus', 'Griff zum Bauch ziehen, Ellenbogen nah am Körper', 'Schulterblätter zusammenziehen, langsam zurück'],
    errors: ['Mit dem Oberkörper vor und zurück schaukeln', 'Runder Rücken', 'Knie ganz durchdrücken'],
  },
  klimmzuege: {
    look: 'Hohe Stange, frei oder an einem Gestell. Eine Klimmzugmaschine hat zusätzlich ein Kniepolster, das dich mit Gegengewicht hochdrückt.',
    setup: ['Griff etwas weiter als schulterbreit, Handflächen nach vorn', 'An der Maschine: mehr Gewicht bedeutet mehr Hilfe'],
    steps: ['Aus dem Hang zuerst die Schulterblätter nach unten ziehen', 'Brust Richtung Stange ziehen, Kinn über die Stange', 'Langsam bis fast gestreckte Arme absenken'],
    errors: ['Schwung aus den Beinen', 'Nur halbe Bewegung', 'Sich fallen lassen'],
  },
  kh_rudern: {
    look: 'Flache Bank und eine Kurzhantel.',
    setup: ['Ein Knie und die Hand derselben Seite auf die Bank, der andere Fuß steht am Boden', 'Rücken gerade, fast waagerecht'],
    steps: ['Hantel mit gestrecktem Arm hängen lassen', 'Ellenbogen nah am Körper Richtung Hüfte ziehen', 'Kurz halten und langsam absenken'],
    errors: ['Oberkörper verdrehen', 'Hantel zur Schulter statt zur Hüfte ziehen', 'Runder Rücken'],
  },
  pullover: {
    look: 'Sitz mit Rückenpolster. Ein Bügel oder Armpolster führt von über dem Kopf in einem Bogen vor den Bauch.',
    setup: ['Sitz so, dass die Schultern auf Höhe der Drehachse sind', 'Gurt anlegen, falls vorhanden'],
    steps: ['Arme oben, leichte Dehnung im Rücken', 'Mit den Ellenbogen nach unten bis vor den Bauch drücken', 'Langsam nach oben zurück'],
    errors: ['Hohlkreuz in der oberen Position', 'Mit den Händen statt den Ellenbogen drücken', 'Zu weit nach hinten bei Schulterproblemen'],
  },
  schulterpresse: {
    look: 'Sitz mit hohem, fast senkrechtem Rückenpolster. Zwei Griffe starten neben den Schultern und gehen nach oben.',
    setup: ['Sitz so hoch, dass die Griffe etwa auf Schulterhöhe starten', 'Rücken fest anlehnen, Bauch anspannen'],
    steps: ['Griffe nach oben drücken, bis die Arme fast gestreckt sind', 'Schultern unten lassen', 'Langsam bis auf Schulterhöhe senken'],
    errors: ['Starkes Hohlkreuz', 'Ellenbogen oben hart durchdrücken', 'Nur das obere Stück der Bewegung'],
  },
  seitheben_kh: {
    look: 'Zwei leichte Kurzhanteln, im Stehen.',
    setup: ['Füße hüftbreit, Hanteln neben den Oberschenkeln', 'Lieber leicht beginnen'],
    steps: ['Arme mit leicht gebeugten Ellenbogen zur Seite heben', 'Bis etwa Schulterhöhe, die Ellenbogen führen', 'Langsam absenken'],
    errors: ['Schwung aus dem Oberkörper', 'Schultern zu den Ohren ziehen', 'Zu schweres Gewicht'],
  },
  seitheben_maschine: {
    look: 'Sitz mit zwei Polstern außen an den Oberarmen, die du zur Seite nach oben drückst.',
    setup: ['Sitz so, dass die Schultern auf Höhe der Drehachsen sind', 'Ellenbogen liegen an den Polstern'],
    steps: ['Mit den Oberarmen gegen die Polster nach außen drücken', 'Bis etwa Schulterhöhe heben', 'Langsam absenken, ohne abzulegen'],
    errors: ['Mit den Händen statt den Oberarmen drücken', 'Schultern hochziehen', 'Mit Schwung arbeiten'],
  },
  reverse_butterfly: {
    look: 'Meist das gleiche Gerät wie Butterfly. Du sitzt mit der Brust zum Polster und führst die Arme nach hinten.',
    setup: ['Hebelarme ganz nach vorn stellen', 'Sitz so hoch, dass die Hände auf Schulterhöhe sind'],
    steps: ['Brust ans Polster, Ellenbogen leicht gebeugt', 'Arme im Bogen nach außen und hinten führen', 'Langsam nach vorn zurück'],
    errors: ['Brust löst sich vom Polster', 'Schultern hochziehen', 'Ziehen wie beim Rudern'],
  },
  face_pulls: {
    look: 'Kabelzug mit einem Seil als Griff, Rolle etwa auf Gesichtshöhe.',
    setup: ['Rolle auf Höhe von Gesicht oder etwas darüber', 'Seilenden greifen, zwei Schritte zurück, stabiler Stand'],
    steps: ['Seil zum Gesicht ziehen, Ellenbogen hoch und nach außen', 'Hände am Ende neben den Ohren, Schulterblätter zusammen', 'Langsam zurück'],
    errors: ['Zu viel Gewicht und Ziehen aus dem Rücken', 'Ellenbogen fallen nach unten', 'Hohlkreuz'],
  },
  beinpresse: {
    look: 'Sitz mit Rückenlehne vor einer großen Fußplatte. Entweder bewegt sich die Platte oder der Sitz auf einer Schiene.',
    setup: ['Füße etwa hüftbreit auf die Mitte der Platte', 'Gerät mit Gewichtsblock: Sitz so, dass die Knie am Start etwa 90 Grad gebeugt sind', 'Schlitten mit Gewichtsscheiben: Tiefenanschlag einstellen, Platte wegdrücken, Sicherung lösen und zuerst langsam absenken. Nach dem Satz die Sicherung wieder einrasten', 'Rücken und Gesäß liegen fest an'],
    steps: ['Über die ganze Fußsohle drücken, Fersen bleiben auf der Platte', 'Beine strecken, aber die Knie nicht ganz durchdrücken', 'Langsam zurück, Knie zeigen in Richtung der Fußspitzen'],
    errors: ['Knie fallen nach innen', 'Gesäß hebt ab und der untere Rücken wird rund', 'Knie hart durchdrücken'],
  },
  beinstrecker: {
    look: 'Sitz mit Rückenlehne. Ein Rollenpolster liegt vorn über den Füßen am Schienbein, du streckst die Beine nach oben.',
    setup: ['Lehne so, dass die Knie auf Höhe der Drehachse sind', 'Polster knapp über dem Fußgelenk'],
    steps: ['Griffe halten, Gesäß bleibt auf dem Sitz', 'Beine strecken und oben kurz halten', 'Langsam absenken, ohne abzulegen'],
    errors: ['Gewicht mit Schwung hochwerfen', 'Gesäß hebt ab', 'Polster zu hoch am Schienbein'],
  },
  beinbeuger: {
    look: 'Sitz mit Rückenlehne. Eine Rolle liegt hinter den Waden, ein zweites Polster klemmt die Oberschenkel von oben fest. Für das Gerät zum Liegen gibt es die Übung „Beinbeuger liegend“.',
    setup: ['Knie auf Höhe der Drehachse', 'Rolle knapp oberhalb der Fersen', 'Das obere Polster fest auf die Oberschenkel stellen'],
    steps: ['Fersen Richtung Gesäß ziehen', 'Kurz halten', 'Langsam strecken, bis die Beine fast gerade sind'],
    errors: ['Hüfte hebt ab oder Hohlkreuz', 'Zurückschnellen lassen', 'Nur halbe Bewegung'],
  },
  kniebeuge: {
    look: 'Hohes Gestell mit einer Langhantel auf Schulterhöhe.',
    setup: ['Ablage etwas unter Schulterhöhe, Sicherung knapp unter dem tiefsten Punkt', 'Stange auf den oberen Rücken, nicht auf den Nacken', 'Füße etwa schulterbreit, Fußspitzen leicht nach außen'],
    steps: ['Tief einatmen, Bauch fest', 'Hüfte nach hinten und unten, Knie in Richtung der Fußspitzen', 'So tief, wie der Rücken gerade bleibt', 'Über die ganze Fußsohle nach oben drücken'],
    errors: ['Knie fallen nach innen', 'Fersen heben ab', 'Runder Rücken'],
  },
  ausfallschritte: {
    look: 'Freie Fläche, mit oder ohne Kurzhanteln.',
    setup: ['Aufrecht stehen, Füße hüftbreit', 'Hanteln seitlich hängen lassen'],
    steps: ['Großen Schritt nach vorn', 'Senkrecht absenken, bis das hintere Knie knapp über dem Boden ist', 'Über die vordere Ferse zurückdrücken, dann Seite wechseln'],
    errors: ['Vorderes Knie knickt nach innen', 'Zu kurzer Schritt', 'Oberkörper fällt nach vorn'],
  },
  hip_thrust: {
    look: 'Quer gestellte Bank mit Langhantel auf der Hüfte, manchmal eine eigene Maschine mit Rückenpolster und Hüftgurt.',
    setup: ['Schulterblätter liegen an der Bankkante', 'Polster zwischen Stange und Hüfte', 'Füße so, dass die Unterschenkel oben senkrecht stehen'],
    steps: ['Kinn leicht zur Brust, Bauch fest', 'Hüfte heben, bis Oberkörper und Oberschenkel eine Linie sind', 'Gesäß oben fest anspannen, langsam senken'],
    errors: ['Hohlkreuz am höchsten Punkt', 'Über die Zehen drücken', 'Füße zu weit weg'],
  },
  abduktor: {
    look: 'Sitz mit zwei Polstern außen an den Knien. Du drückst die Beine auseinander. Sieht fast gleich aus wie die Adduktorenmaschine.',
    setup: ['Startposition mit geschlossenen Beinen', 'Rücken anlehnen, Polster außen an den Knien'],
    steps: ['Beine gegen die Polster nach außen drücken', 'Kurz halten', 'Langsam schließen, ohne das Gewicht abzulegen'],
    errors: ['Mit Schwung arbeiten', 'Gesäß hebt ab', 'Zurückschnellen lassen'],
  },
  adduktor: {
    look: 'Sitz mit zwei Polstern innen an den Knien. Du drückst die Beine zusammen. Sieht fast gleich aus wie die Abduktorenmaschine.',
    setup: ['Startweite so, dass die Innenseiten leicht gedehnt sind, ohne Schmerz', 'Rücken anlehnen'],
    steps: ['Beine gegen die Polster zusammendrücken', 'Kurz halten', 'Langsam öffnen'],
    errors: ['Startweite zu groß', 'Ruckartig schließen', 'Zu schnell öffnen'],
  },
  rum_kreuzheben: {
    look: 'Langhantel oder zwei Kurzhanteln, im Stehen.',
    setup: ['Füße hüftbreit, Hantel nah an den Oberschenkeln', 'Knie leicht gebeugt, der Winkel bleibt gleich'],
    steps: ['Hüfte weit nach hinten schieben, Rücken gerade', 'Hantel dicht an den Beinen bis etwa unter das Knie senken', 'Hüfte nach vorn bringen und aufrichten'],
    errors: ['Runder Rücken', 'Aus den Knien statt aus der Hüfte arbeiten', 'Hantel weit vor dem Körper'],
  },
  wadenheben: {
    look: 'Gerät zum Stehen mit zwei Schulterpolstern und einer kleinen Stufe für die Fußballen. Für das Gerät zum Sitzen gibt es die Übung „Wadenheben sitzend“.',
    setup: ['Schultern unter die Polster, Fußballen auf die Kante, Fersen frei', 'Knie fast gestreckt halten'],
    steps: ['Fersen langsam tief absenken', 'So hoch wie möglich auf die Fußballen drücken', 'Oben eine Sekunde halten'],
    errors: ['Wippen', 'Nur kleine Bewegung', 'Auf die Außenkante kippen'],
  },
  bizepscurl_maschine: {
    look: 'Sitz vor einem schrägen Armpolster. Davor ein Griff, den du nach oben zu dir ziehst.',
    setup: ['Sitz so hoch, dass die Oberarme ganz aufliegen', 'Ellenbogen auf Höhe der Drehachse'],
    steps: ['Oberarme bleiben fest auf dem Polster', 'Griff nach oben beugen, kurz anspannen', 'Langsam senken, bis die Arme fast gestreckt sind'],
    errors: ['Schultern nach vorn ziehen', 'Arme unten hart durchstrecken', 'Gesäß hebt vom Sitz ab'],
  },
  bizepscurl_kh: {
    look: 'Zwei Kurzhanteln, im Stehen oder Sitzen.',
    setup: ['Aufrecht, Ellenbogen nah am Körper', 'Handflächen zeigen nach vorn'],
    steps: ['Hanteln nach oben beugen, Oberarme bleiben ruhig', 'Oben kurz anspannen', 'Langsam ganz absenken'],
    errors: ['Schwung aus dem Rücken', 'Ellenbogen wandern nach vorn', 'Zu schnelles Absenken'],
  },
  hammercurl: {
    look: 'Zwei Kurzhanteln. Die Handflächen zeigen die ganze Zeit zueinander.',
    setup: ['Aufrecht, Hanteln neben dem Körper', 'Daumen zeigen nach vorn'],
    steps: ['Hanteln beugen, ohne die Hände zu drehen', 'Ellenbogen bleiben am Körper', 'Langsam absenken'],
    errors: ['Schwung holen', 'Hände verdrehen', 'Schultern hochziehen'],
  },
  bizepscurl_kabel: {
    look: 'Kabelzug mit der Rolle ganz unten, kurze Stange oder Seil als Griff.',
    setup: ['Rolle nach unten stellen', 'Einen Schritt vom Turm weg, aufrecht stehen'],
    steps: ['Ellenbogen an den Körper', 'Griff nach oben beugen', 'Langsam gegen den Zug absenken'],
    errors: ['Nach hinten lehnen', 'Ellenbogen wandern nach vorn', 'Gewicht unten ablegen'],
  },
  dips: {
    look: 'Zwei parallele Holme, zwischen denen du dich abstützt. An der Maschine hilft ein Kniepolster mit Gegengewicht.',
    setup: ['Auf gestreckte Arme stützen, Schultern tief', 'An der Maschine: mehr Gewicht bedeutet mehr Hilfe'],
    steps: ['Langsam absenken, bis die Oberarme etwa waagerecht sind', 'Ellenbogen zeigen nach hinten', 'Nach oben drücken'],
    errors: ['Zu tief absenken', 'Schultern ziehen zu den Ohren', 'Mit den Beinen schwingen'],
  },
  trizeps_maschine: {
    look: 'Sitz mit Rückenlehne und zwei Griffen neben der Hüfte, die du nach unten drückst. Manche Modelle haben stattdessen ein Armpolster vor dir, auf dem du die Arme streckst.',
    setup: ['Griffe neben der Hüfte: Sitz so hoch, dass die Ellenbogen oben etwa 90 Grad gebeugt sind', 'Modell mit Armpolster: Ellenbogen auf Höhe der Drehachse, Oberarme liegen ganz auf', 'Rücken anlehnen, Gurt schließen, falls vorhanden'],
    steps: ['Schultern tief, Ellenbogen nah am Körper', 'Griffe nach unten drücken, bis die Arme fast gestreckt sind. Mit Armpolster bewegen sich nur die Unterarme', 'Langsam nach oben zurück'],
    errors: ['Schultern hochziehen', 'Oberkörper nach vorn lehnen, um mehr Gewicht zu schaffen', 'Ellenbogen weit nach außen'],
  },
  trizeps_kabel: {
    look: 'Kabelzug mit der Rolle ganz oben, Seil oder kurze Stange als Griff.',
    setup: ['Rolle nach oben stellen', 'Nah an den Turm, Oberkörper leicht vorgebeugt'],
    steps: ['Ellenbogen seitlich am Körper fixieren', 'Griff nach unten drücken, bis die Arme gestreckt sind', 'Langsam bis etwa 90 Grad zurück'],
    errors: ['Ellenbogen wandern nach vorn', 'Mit dem Oberkörper drücken', 'Schultern hochziehen'],
  },
  french_press: {
    look: 'Flache Bank mit einer gebogenen Stange (SZ Stange) oder zwei Kurzhanteln.',
    setup: ['Auf den Rücken legen, Arme gestreckt über den Schultern', 'Griff etwa schulterbreit'],
    steps: ['Nur die Unterarme beugen, Stange Richtung Stirn oder knapp dahinter senken', 'Oberarme bleiben ruhig', 'Arme wieder strecken'],
    errors: ['Ellenbogen gehen weit auseinander', 'Oberarme bewegen sich mit', 'Zu schweres Gewicht über dem Kopf'],
  },
  crunches: {
    look: 'Matte am Boden oder eine Bauchbank. Zusatzgewicht hältst du vor der Brust.',
    setup: ['Auf den Rücken legen, Knie gebeugt', 'Gewicht mit beiden Händen an die Brust'],
    steps: ['Unteren Rücken in die Unterlage drücken', 'Schultern mit dem Ausatmen anheben, Rippen Richtung Becken', 'Langsam absenken'],
    errors: ['Am Kopf ziehen', 'Mit Schwung hochreißen', 'Ganz aufsetzen statt einrollen'],
  },
  bauchmaschine: {
    look: 'Sitz mit Griffen über oder neben den Schultern oder einem Polster vor der Brust. Du rollst den Oberkörper nach vorn ein.',
    setup: ['Sitz so, dass die Drehachse etwa auf Höhe des Bauchs liegt', 'Füße fest, Griffe locker halten'],
    steps: ['Ausatmen und den Oberkörper einrollen, Rippen Richtung Becken', 'Unten kurz anspannen', 'Langsam aufrichten, Spannung halten'],
    errors: ['Mit den Armen ziehen', 'Nur in der Hüfte klappen, der Rücken bleibt steif', 'Mit Schwung arbeiten'],
  },
  beinheben: {
    look: 'Klimmzugstange oder ein hohes Gestell mit Rückenpolster und Unterarmstützen.',
    setup: ['Ruhig hängen oder auf die Unterarme stützen', 'Schultern aktiv, nicht durchhängen'],
    steps: ['Bauch anspannen und das Becken aufrichten, damit kein Hohlkreuz entsteht', 'Knie oder gestreckte Beine bis mindestens zur Waagerechten heben', 'Langsam absenken, ohne zu schwingen'],
    errors: ['Schwingen', 'Nur die Beine heben, das Becken bleibt starr', 'Fallen lassen'],
  },
  kabelcrunch: {
    look: 'Kabelzug mit der Rolle oben und einem Seil. Du kniest davor.',
    setup: ['Vor dem Turm knien, Seil neben den Kopf halten', 'Hüfte bleibt während der Übung ruhig'],
    steps: ['Oberkörper einrollen, Ellenbogen Richtung Oberschenkel', 'Unten kurz anspannen', 'Langsam aufrichten'],
    errors: ['Mit den Armen ziehen', 'Gesäß auf die Fersen setzen', 'Rücken bleibt gerade'],
  },
  hyperextension: {
    look: 'Schräges Gestell mit Hüftpolster und Rollen für die Füße. Der Oberkörper hängt frei nach vorn.',
    setup: ['Polster knapp unter dem Beckenknochen, damit du frei abknicken kannst', 'Fersen unter die Rollen'],
    steps: ['Mit geradem Rücken aus der Hüfte nach unten beugen', 'Anheben, bis der Körper eine gerade Linie ist', 'Gesäß und unteren Rücken kurz anspannen'],
    errors: ['Oben ins Hohlkreuz überstrecken', 'Mit Schwung hochkommen', 'Polster zu hoch, dann geht die Bewegung nicht aus der Hüfte'],
  },
  rueckenstrecker: {
    look: 'Sitz mit einem Rollenpolster am oberen Rücken. Du drückst den Oberkörper nach hinten.',
    setup: ['Polster auf Höhe der Schulterblätter', 'Füße fest auf die Platte, Gurt schließen, falls vorhanden'],
    steps: ['Leicht nach vorn gebeugt starten', 'Oberkörper kontrolliert nach hinten drücken', 'Langsam zurück'],
    errors: ['Zu weit nach hinten ins Hohlkreuz', 'Ruckartig starten', 'Mit den Beinen wegdrücken'],
  },
  schraegbrustpresse: {
    look: 'Wie die Brustpresse, aber die Lehne ist nach hinten geneigt und die Griffe gehen schräg nach oben.',
    setup: ['Sitz so hoch, dass die Griffe auf Höhe der oberen Brust starten', 'Rücken und Kopf liegen an, Füße fest am Boden'],
    steps: ['Schulterblätter nach hinten und unten ziehen', 'Griffe schräg nach oben drücken, bis die Arme fast gestreckt sind', 'Langsam zurück, bis die obere Brust leicht gedehnt ist'],
    errors: ['Schultern wandern nach oben', 'Starkes Hohlkreuz', 'Ellenbogen ganz nach außen'],
  },
  latzug_eng: {
    look: 'Gleiches Gerät wie der Latzug, aber mit einem kurzen Griff statt der breiten Stange. Den Griff wechselst du am Karabiner.',
    setup: ['Engen Griff einhängen und prüfen, ob der Karabiner geschlossen ist', 'Polster fest auf die Oberschenkel stellen'],
    steps: ['Brust heben, Oberkörper ganz leicht zurücklehnen', 'Ellenbogen nah am Körper nach unten ziehen', 'Griff zur oberen Brust führen, kurz halten, langsam zurück'],
    errors: ['Weit nach hinten lehnen', 'Schultern oben zu den Ohren ziehen lassen', 'Griff mit Schwung ziehen'],
  },
  schulterdruecken_kh: {
    look: 'Bank mit fast senkrecht gestellter Lehne im Freihantelbereich, dazu zwei Kurzhanteln.',
    setup: ['Lehne fast senkrecht stellen, etwa 75 bis 85 Grad', 'Hanteln mit den Oberschenkeln auf Schulterhöhe bringen'],
    steps: ['Rücken anlehnen, Bauch fest', 'Hanteln neben den Schultern nach oben drücken, bis die Arme fast gestreckt sind', 'Langsam bis etwa auf Ohrhöhe oder Schulterhöhe senken'],
    errors: ['Starkes Hohlkreuz', 'Hanteln oben aneinander schlagen', 'Ellenbogen weit hinter den Körper führen'],
  },
  seitheben_kabel: {
    look: 'Kabelzug mit der Rolle ganz unten und einem einzelnen Griff. Du stehst seitlich dazu.',
    setup: ['Rolle nach unten stellen', 'Griff mit der Hand nehmen, die weiter vom Turm weg ist. Das Kabel läuft vor dem Körper'],
    steps: ['Aufrecht stehen, Ellenbogen leicht gebeugt', 'Arm zur Seite bis etwa Schulterhöhe heben', 'Langsam gegen den Zug senken, danach Seite wechseln'],
    errors: ['Oberkörper zur Seite neigen', 'Schulter zum Ohr ziehen', 'Zu schweres Gewicht und Schwung'],
  },
  hackenschmidt: {
    look: 'Schräges Gerät mit Rückenpolster auf Schienen, zwei Schulterpolstern und einer großen Fußplatte. Meist werden Gewichtsscheiben aufgesteckt.',
    setup: ['Rücken ans Polster, Schultern unter die Schulterpolster', 'Füße etwa schulterbreit auf die Platte', 'Anschlag für die Tiefe einstellen, falls vorhanden'],
    steps: ['Beine strecken und die Sicherung lösen', 'Langsam absenken, bis die Knie etwa 90 Grad gebeugt sind', 'Über die ganze Fußsohle nach oben drücken, Knie nicht ganz durchdrücken', 'Nach dem Satz die Sicherung wieder einrasten'],
    errors: ['Knie fallen nach innen', 'Fersen heben ab', 'Gesäß löst sich unten vom Polster'],
  },
  multipresse_kniebeuge: {
    look: 'Langhantel, die in zwei senkrechten oder leicht schrägen Schienen läuft. An den Schienen sind viele Haken zum Einrasten.',
    setup: ['Stange etwas unter Schulterhöhe einrasten, Sicherungsanschläge einstellen', 'Stange auf den oberen Rücken, nicht auf den Nacken', 'Füße etwa schulterbreit, ein kleines Stück vor der Stange'],
    steps: ['Stange anheben und durch Drehen aus den Haken lösen', 'Kontrolliert absenken, Rücken bleibt gerade', 'Über die ganze Fußsohle nach oben drücken', 'Am Ende die Stange wieder eindrehen'],
    errors: ['Haken am Ende nicht sicher eingerastet', 'Füße viel zu weit vorn', 'Knie fallen nach innen'],
  },
  beinbeuger_liegend: {
    look: 'Liegebank, auf der du auf dem Bauch liegst. Am Ende sitzt eine Rolle, die knapp oberhalb der Fersen aufliegt.',
    setup: ['Knie knapp hinter der Bankkante, auf Höhe der Drehachse', 'Rolle knapp oberhalb der Fersen', 'Griffe unter der Bank fassen'],
    steps: ['Hüfte fest auf das Polster drücken', 'Fersen Richtung Gesäß ziehen, kurz halten', 'Langsam strecken, bis die Beine fast gerade sind'],
    errors: ['Hüfte hebt ab und es entsteht ein Hohlkreuz', 'Zurückschnellen lassen', 'Mit Schwung arbeiten'],
  },
  gesaessmaschine: {
    look: 'Gerät zum Stehen oder Knien mit Polster für den Oberkörper und einer Fußplatte, die du mit einem Bein nach hinten drückst.',
    setup: ['Oberkörper auf das Polster stützen, Griffe fassen', 'Einen Fuß mittig auf die Platte, das Standbein ist leicht gebeugt'],
    steps: ['Bauch anspannen, Becken gerade halten', 'Platte mit der Ferse nach hinten drücken, bis die Hüfte gestreckt ist', 'Gesäß kurz anspannen, langsam zurück, danach Seite wechseln'],
    errors: ['Hohlkreuz am Ende der Bewegung', 'Becken dreht zur Seite auf', 'Mit Schwung stoßen'],
  },
  wadenheben_sitzend: {
    look: 'Kleiner Sitz mit Polster über den Knien und einer Fußleiste. Das Gewicht steckt oft als Scheibe vorn am Hebel.',
    setup: ['Fußballen auf die Leiste, Fersen frei', 'Polster knapp oberhalb der Knie auf die Oberschenkel stellen', 'Fersen leicht anheben und die Sicherung lösen'],
    steps: ['Fersen langsam tief absenken', 'So hoch wie möglich auf die Fußballen drücken', 'Oben kurz halten, nach dem Satz die Sicherung wieder einlegen'],
    errors: ['Wippen', 'Nur kleine Bewegung', 'Mit den Händen am Polster mitziehen'],
  },
  rumpfrotation: {
    look: 'Drehbarer Sitz oder drehbare Griffe mit Polstern am Oberkörper. Du drehst den Körper gegen Widerstand zur Seite.',
    setup: ['Startwinkel so einstellen, dass du leicht gedreht beginnst, ohne dass etwas zieht', 'Aufrecht sitzen, Becken und Knie fest an den Polstern', 'Leicht beginnen'],
    steps: ['Bauch anspannen, Rücken lang', 'Langsam zur anderen Seite drehen', 'Kontrolliert zurück, danach die Startseite wechseln'],
    errors: ['Mit Schwung drehen', 'Zu großer Drehwinkel', 'Mit den Armen statt mit dem Rumpf arbeiten'],
  },
};

const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');

// Erst über die feste Kennung (bleibt beim Umbenennen gleich), dann über den Namen
export function infoKey(ex, defaults = []) {
  if (!ex) return null;
  if (INFO[ex.id]) return ex.id;
  if (ALIAS[ex.id]) return ALIAS[ex.id];
  const n = norm(ex.name);
  return NAMES[n] ?? defaults.find((d) => norm(d.name) === n && INFO[d.id])?.id ?? null;
}

export const exerciseInfo = (key) => INFO[key] ?? null;
