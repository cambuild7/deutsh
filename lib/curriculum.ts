// Stable lesson and turn IDs are the keys of the review schedule. Append, never reorder.
export const levels = ['A1','A2','B1','B2'] as const
export type Level = typeof levels[number]
export const interests=['Social life','Travel','University','Fitness','Outdoors','Finance','Science','Literature'] as const
type Unit = [Level, string, string, typeof interests[number], string, string, string, string, string, string]
// Band, goal, setting, interest, pattern, explanation, noun, three exchanges.
// Braces mark the retrieval target. Each exchange is also a listening item and two cards.
const source:Unit[]=[
['A1','Introducing yourself','Meeting someone new','Social life','Present tense','Use ich with the -e ending and du with -st. After a question word, put the conjugated verb before the subject.',
'der Name|name|Namen|Wie ist dein Name?',
'Hallo! Ich bin Lena. Wie heißt du?|Hi! I’m Lena. What’s your name?|Ich {heiße} Alex.|My name is Alex.',
'Woher kommst du?|Where are you from?|Ich {komme} aus England.|I come from England.',
'Wo wohnst du jetzt?|Where do you live now?|Ich {wohne} in Berlin.|I live in Berlin.'],
['A1','Ordering at a café','Coffee and breakfast','Social life','Gender and the accusative','A masculine direct object takes einen. Feminine eine and neuter ein stay the same. Ich hätte gern is a polite way to order.',
'der Kaffee|coffee|Kaffees|Der Kaffee ist heiß.',
'Guten Morgen! Was möchten Sie trinken?|Good morning! What would you like to drink?|Ich hätte gern {einen} Kaffee.|I’d like a coffee.',
'Und zum Essen?|And to eat?|Ich nehme {ein} Brötchen.|I’ll have a bread roll.',
'Möchten Sie noch etwas?|Would you like anything else?|Noch {eine} Brezel, bitte.|Another pretzel, please.'],
['A1','Shopping and prices','At the market','Travel','Numbers and agreement','Use kostet with one thing and kosten with several. For 21 to 99, say the units before the tens, as in zweiundzwanzig.',
'der Apfel|apple|Äpfel|Der Apfel kostet einen Euro.',
'Wie viele Äpfel möchten Sie?|How many apples would you like?|Ich nehme {drei} Äpfel.|I’ll take three apples.',
'Darf es noch etwas sein?|Anything else?|Wie viel {kosten} die Birnen?|How much are the pears?',
'Ein Kilo kostet vier Euro.|A kilo costs four euros.|Dann nehme ich {zwei} Kilo.|Then I’ll take two kilos.'],
['A1','Finding your way','Public transport','Travel','Sentence structure','The finite verb goes second in a statement. In yes or no questions, move it to the front.',
'die Bahn|train or railway|Bahnen|Ich fahre mit der Bahn.',
'Wohin möchten Sie?|Where would you like to go?|Ich {möchte} zum Bahnhof.|I’d like to go to the station.',
'Da vorne ist die Haltestelle.|The stop is up ahead.|{Fährt} dieser Bus zum Bahnhof?|Does this bus go to the station?',
'Ja, er fährt in fünf Minuten.|Yes, it leaves in five minutes.|Dann {warte} ich hier.|Then I’ll wait here.'],
['A1','Getting to know people','Making friends on campus','University','Nominative and sein','The subject is in the nominative. Match sein to the subject. Use ich bin, du bist and wir sind.',
'das Studium|degree studies|Studien|Mein Studium beginnt im Oktober.',
'Bist du neu hier?|Are you new here?|Ja, ich {bin} neu an der Uni.|Yes, I’m new at university.',
'Was studierst du?|What are you studying?|Ich studiere Biologie. Und wer {bist} du?|I study biology. And who are you?',
'Ich bin Mia. Wir haben zusammen Chemie.|I’m Mia. We have chemistry together.|Dann {sind} wir im selben Kurs.|Then we’re in the same class.'],
['A1','Talking about hobbies','Rowing and fitness','Fitness','Modal verbs','Conjugate the modal verb in second position and put the infinitive at the end. Können expresses ability or availability.',
'das Boot|boat|Boote|Das Boot liegt im Wasser.',
'Was machst du gern?|What do you like doing?|Ich gehe gern {rudern}.|I like going rowing.',
'Kannst du schwimmen?|Can you swim?|Ja, ich {kann} gut schwimmen.|Yes, I can swim well.',
'Wollen wir zusammen trainieren?|Shall we train together?|Gern! Wann {können} wir anfangen?|Gladly! When can we start?'],
['A2','A day in the city','Daily routines','Social life','Separable verbs','In a main clause the prefix of aufstehen, einkaufen or anrufen moves to the end. Keep it attached to an infinitive.',
'der Alltag|everyday life||Sport gehört zu meinem Alltag.',
'Wann stehst du auf?|When do you get up?|Ich stehe um sieben Uhr {auf}.|I get up at seven.',
'Was machst du nach der Arbeit?|What do you do after work?|Ich kaufe noch schnell {ein}.|I’ll quickly do some shopping.',
'Und wie erreichen wir uns?|And how will we reach each other?|Ich rufe dich später {an}.|I’ll call you later.'],
['A2','Travelling by train','A weekend in Vienna','Travel','Spoken past','Use haben or sein with the past participle. Travel to a destination often takes sein, while buying and visiting take haben.',
'die Fahrkarte|train ticket|Fahrkarten|Ich habe die Fahrkarte schon gekauft.',
'Wohin bist du am Wochenende gefahren?|Where did you go at the weekend?|Ich {bin} nach Wien gefahren.|I went to Vienna.',
'Hast du die Fahrkarte online gekauft?|Did you buy the ticket online?|Ja, ich {habe} sie gestern gekauft.|Yes, I bought it yesterday.',
'Was hast du dort gemacht?|What did you do there?|Ich habe Freunde {besucht}.|I visited friends.'],
['A2','Renting a room','A flat viewing','University','Dative prepositions','Mit, bei and von take the dative. Use dem or einem with masculine and neuter nouns, der or einer with feminine nouns.',
'das Zimmer|room|Zimmer|Das Zimmer ist noch frei.',
'Mit wem möchten Sie wohnen?|Who would you like to live with?|Mit {einer} Freundin.|With a female friend.',
'Wie kommen Sie zur Uni?|How do you get to university?|Ich fahre mit {dem} Rad.|I go by bike.',
'Wo wohnen Sie im Moment?|Where do you live at the moment?|Ich wohne bei {einem} Freund.|I’m staying with a male friend.'],
['A2','Making plans together','Going on a date','Social life','Time and word order','If a time expression comes first, keep the finite verb second and move the subject after it.',
'der Abend|evening|Abende|Der Abend war schön.',
'Hast du am Freitag Zeit?|Are you free on Friday?|Am Freitag {habe} ich frei.|I’m off on Friday.',
'Wollen wir uns um acht treffen?|Shall we meet at eight?|Um acht {bin} ich noch unterwegs.|At eight I’ll still be on my way.',
'Wie wäre es um neun?|How about nine?|Um neun {passt} es mir gut.|Nine works well for me.'],
['A2','Hiking in the Alps','A mountain hike','Outdoors','Location and direction','With two-way prepositions like in and auf, use the dative for location and the accusative for a destination.',
'der Berg|mountain|Berge|Der Berg ist hoch.',
'Wo bist du gerade?|Where are you right now?|Ich bin in {der} Hütte.|I’m in the mountain hut.',
'Wohin gehen wir morgen?|Where are we going tomorrow?|Wir steigen auf {den} Berg.|We’re climbing the mountain.',
'Wo machen wir Pause?|Where will we take a break?|Auf {dem} Gipfel machen wir Pause.|We’ll take a break at the summit.'],
['A2','On the ski slopes','Renting skis','Outdoors','Past forms of sein and haben','In conversation, war and hatte are common for past states. Add -en for the first person plural.',
'der Ski|ski|Skier|Der Ski ist zu lang.',
'Waren Sie schon mal hier?|Have you been here before?|Ja, ich {war} letztes Jahr hier.|Yes, I was here last year.',
'Hatten Sie eigene Skier?|Did you have your own skis?|Nein, ich {hatte} keine eigenen.|No, I didn’t have my own.',
'Waren Sie mit Freunden da?|Were you here with friends?|Wir {waren} zu viert.|There were four of us.'],
['B1','Sharing opinions','A seminar discussion','University','Subordinate clauses','After weil, dass and obwohl, the conjugated verb usually goes at the end. Separate the two clauses with a comma.',
'das Seminar|seminar|Seminare|Das Seminar beginnt gleich.',
'Warum gefällt dir das Seminar?|Why do you like the seminar?|Weil wir oft in kleinen Gruppen {arbeiten}.|Because we often work in small groups.',
'Findest du den Kurs zu schwer?|Do you find the course too hard?|Ich denke, dass das Tempo gut {ist}.|I think the pace is good.',
'Kommst du morgen auch?|Are you coming tomorrow too?|Ja, obwohl ich viel zu tun {habe}.|Yes, although I have a lot to do.'],
['B1','Telling a story','A missed connection','Travel','Narrating the past','Als introduces a single past event. Put the finite verb last in that clause. After a leading clause the main verb comes next.',
'der Anschluss|connection|Anschlüsse|Ich habe den Anschluss verpasst.',
'Was ist am Bahnhof passiert?|What happened at the station?|Als ich ankam, {war} der Zug schon weg.|When I arrived, the train was already gone.',
'Wie bist du weitergekommen?|How did you continue your journey?|Als ich den Bus sah, {bin} ich losgerannt.|When I saw the bus, I started running.',
'Und wie ging es aus?|And how did it end?|Als ich einstieg, {musste} ich lachen.|When I got on, I had to laugh.'],
['B1','Planning a training season','The rowing club','Fitness','Future with werden','Put the right form of werden in second position and the infinitive last. In conversation, the present with a time phrase also expresses future plans.',
'das Rennen|race|Rennen|Das Rennen findet im Mai statt.',
'Wie bereitest du dich auf das Rennen vor?|How are you preparing for the race?|Ich {werde} öfter auf dem Wasser trainieren.|I’ll train on the water more often.',
'Was macht die Mannschaft im Winter?|What will the team do in winter?|Wir {werden} in der Halle rudern.|We’ll row indoors.',
'Wer organisiert die Reise?|Who is organising the trip?|Unsere Trainerin {wird} sich darum kümmern.|Our coach will take care of it.'],
['B1','Working in a lab','Biochemistry practical','Science','Adjective endings','After a definite article, adjectives in the nominative singular end in -e. Use -en after den in the masculine accusative and after dative articles.',
'die Probe|sample|Proben|Wir kühlen die Probe.',
'Was fällt dir an der Probe auf?|What do you notice about the sample?|Die {neue} Probe ist klar.|The new sample is clear.',
'Welchen Versuch wiederholen wir?|Which experiment are we repeating?|Wir wiederholen den {ersten} Versuch.|We’re repeating the first experiment.',
'Womit misst du die Temperatur?|What do you measure the temperature with?|Mit dem {digitalen} Thermometer.|With the digital thermometer.'],
['B1','Talking about a novel','The book club','Literature','Relative clauses','Use the gender and number of the noun, but choose the case from the role inside the relative clause. The verb comes last.',
'der Roman|novel|Romane|Der Roman spielt in Wien.',
'Was liest du gerade?|What are you reading right now?|Einen Roman, {der} in Wien spielt.|A novel set in Vienna.',
'Wer hat das Buch geschrieben?|Who wrote the book?|Eine Autorin, {die} ich sehr mag.|An author I really like.',
'Kennst du den Übersetzer?|Do you know the translator?|Ja, das ist der Mann, {den} wir gestern getroffen haben.|Yes, that’s the man we met yesterday.'],
['B1','Giving advice','An everyday dilemma','Social life','Konjunktiv II','Use würde with an infinitive to soften advice. Wäre and hätte are the usual hypothetical forms of sein and haben.',
'der Rat|advice||Dein Rat hilft mir.',
'Was würdest du an meiner Stelle tun?|What would you do in my position?|Ich {würde} erst mal darüber schlafen.|I’d sleep on it first.',
'Wäre ein Umzug sinnvoll?|Would moving make sense?|Das {wäre} eine gute Lösung.|That would be a good solution.',
'Und wenn du mehr Zeit hättest?|And if you had more time?|Dann {hätte} ich weniger Stress.|Then I’d have less stress.'],
['B2','Interviewing for a job','Investment banking interview','Finance','Genitive relationships','The genitive links nouns. Use des plus -(e)s for most masculine and neuter singular nouns. Feminine and plural nouns take der.',
'das Unternehmen|company|Unternehmen|Das Unternehmen wächst.',
'Was reizt Sie an dieser Stelle?|What attracts you to this role?|Mich reizt die internationale Ausrichtung {des} Unternehmens.|I’m drawn to the company’s international focus.',
'Worauf achten Sie bei einer Übernahme?|What do you consider in an acquisition?|Ich prüfe die Qualität {der} verfügbaren Daten.|I assess the quality of the available data.',
'Wie messen Sie den Erfolg einer Transaktion?|How do you measure the success of a transaction?|Entscheidend ist die Entwicklung {des} Marktwerts.|The change in market value is what matters.'],
['B2','Defending an investment decision','A client briefing','Finance','Concession and contrast','Zwar sets up a concession followed by aber. Dennoch and allerdings fill a clause position, so the verb follows immediately when they come first.',
'das Risiko|risk|Risiken|Wir begrenzen das Risiko.',
'Ist die Bewertung noch gerechtfertigt?|Is the valuation still justified?|Der Kurs ist zwar hoch, {aber} die Gewinne steigen.|The price is high, but earnings are rising.',
'Die Nachfrage könnte doch sinken, oder?|Demand could fall though, couldn’t it?|Das stimmt. Dennoch {bleibt} die Prognose stabil.|That’s true. Nevertheless, the forecast remains stable.',
'Würden Sie jetzt investieren?|Would you invest now?|Ja, allerdings {würde} ich das Risiko streuen.|Yes, though I would diversify the risk.'],
['B2','Explaining research','A biochemistry presentation','Science','Process passive','Use werden plus a past participle for a process. In the simple past, use wurde or wurden. A perfect passive ends with worden.',
'das Enzym|enzyme|Enzyme|Das Enzym bindet das Substrat.',
'Wie wird die Aktivität des Enzyms bestimmt?|How is the enzyme’s activity determined?|Zunächst {wird} die Reaktionsgeschwindigkeit gemessen.|First the reaction rate is measured.',
'Wie haben Sie Störfaktoren ausgeschlossen?|How did you rule out confounding factors?|Alle Proben {wurden} unter identischen Bedingungen gelagert.|All samples were stored under identical conditions.',
'Sind die Ergebnisse bereits überprüft worden?|Have the results already been checked?|Ja, sie sind unabhängig bestätigt {worden}.|Yes, they have been independently confirmed.'],
['B2','Interpreting poetry','A literary discussion','Literature','Unreal conditions','For unreal past conditions, use hätte or wäre with the participle. Use the same auxiliary as in the conversational past.',
'das Gedicht|poem|Gedichte|Das Gedicht hat drei Strophen.',
'Wie wichtig ist die letzte Zeile?|How important is the last line?|Ohne sie {hätte} ich das Gedicht anders verstanden.|Without it I would have understood the poem differently.',
'Was wäre ohne das Bild vom Meer passiert?|What would have happened without the image of the sea?|Die Wirkung {wäre} verloren gegangen.|The effect would have been lost.',
'Wie hätten Sie den Schluss gestaltet?|How would you have written the ending?|Ich {hätte} die Frage offengelassen.|I would have left the question open.'],
['B2','Debating sustainable tourism','Mountain conservation','Outdoors','Purpose and consequence','Use um … zu with a shared subject. Damit can introduce a different subject. Sodass introduces a result.',
'die Umwelt|environment||Wir schützen die Umwelt.',
'Warum sollten wir den Verkehr begrenzen?|Why should we restrict traffic?|Um die Umwelt {zu} schützen.|To protect the environment.',
'Was bringen zusätzliche Busse?|What good are extra buses?|Wir brauchen sie, {damit} Gäste das Auto stehen lassen können.|We need them so visitors can leave the car behind.',
'Welche Folgen hatte die Sperrung?|What were the consequences of the closure?|Es wurde ruhiger, {sodass} die Tiere zurückkehrten.|It got quieter, so the animals returned.'],
['B2','Speaking more naturally','Catching up with friends','Social life','Spoken German and idioms','Use fixed expressions as chunks. Mal softens suggestions and doch can signal encouragement or a reminder.',
'die Geduld|patience||Danke für deine Geduld.',
'Wie läuft es mit der Wohnungssuche?|How’s the apartment search going?|Ich drücke uns die {Daumen}.|I’m keeping my fingers crossed for us.',
'Meinst du, wir sollten noch mal nachfragen?|Do you think we should ask again?|Lass uns doch {mal} anrufen.|Why don’t we give them a call?',
'Und wenn es wieder nicht klappt?|And if it doesn’t work out again?|Dann lassen wir den Kopf nicht {hängen}.|Then we’ll keep our chins up.']
]

export const lessons=source.map(([level,title,scene,interest,grammar,tip,noun,...lines],id)=>{
 const [de,en,plural,example]=noun.split('|')
 const turns=lines.map(line=>{
 const [ask,meaning,gap,answer]=line.split('|')
 return {ask,meaning,gap,answer,reply:gap.replace(/[{}]/g,''),target:gap.split('{')[1].split('}')[0]}
 })
 return {level,title,scene,interest,grammar,tip,id,turns,noun:{de,en,plural,example}}
})
export type Lesson=typeof lessons[number]
export const vocabulary=lessons.flatMap(l=>{
 const entries=l.turns.flatMap(t=>[
 {de:t.reply,en:t.answer,example:t.ask,plural:'',dialogue:true},
 {de:t.ask,en:t.meaning,example:t.reply,plural:'',dialogue:true}])
 return [...entries,{...l.noun,dialogue:false}].map((e,i)=>({...e,id:l.id*7+i,unit:l.id,level:l.level,context:l.scene,
 importance:l.level==='A1'?'Essential':l.level==='A2'?'Everyday':l.level==='B1'?'Independent':'Specialised',
 gender:e.dialogue?'':({der:'Masculine',die:'Feminine',das:'Neuter'}[e.de.split(' ')[0]]||'')}))
})
export const phrases=[
 ['Schön, dich zu sehen!','Nice to see you!'],['Wie geht’s dir?','How are you?'],['Bis später!','See you later!'],['Alles klar?','Everything okay?'],['Freut mich!','Nice to meet you!'],['Keine Sorge!','Don’t worry!'],['Das klingt gut!','That sounds good!'],
 ['Kein Problem!','No problem!'],['Wie bitte?','Pardon?'],['Gern geschehen!','You’re welcome!'],['Bis gleich!','See you in a bit!'],['Danke für deine Hilfe!','Thanks for your help!'],['Mach’s gut!','Take care!'],['Gute Reise!','Have a good trip!']
]
export const pairs=[['Stadt','Staat','city','state','Keep the a short in Stadt and hold it in Staat.'],['schon','schön','already','beautiful','For ö, say eh while rounding your lips.'],['bitten','bieten','to request','to offer','Hold the ie in bieten longer than the i in bitten.'],['Kirche','Kirsche','church','cherry','In Kirche, use a light hiss like the ch in ich. In Kirsche, use sh.'],['fühlen','füllen','to feel','to fill','Round your lips for both vowels. Hold the first ü longer.']]
export const regional=[
 ['de-AT','Grüß Gott! Darf’s noch ein Sackerl sein?','Hello! Would you like a bag as well?','Austria'],
 ['de-CH','Grüezi! Möchten Sie ein Billet nach Zürich?','Hello! Would you like a ticket to Zurich?','Switzerland'],
 ['de-DE','Moin! Wie geht’s dir denn so?','Hi! How’s it going?','Northern Germany']
]
