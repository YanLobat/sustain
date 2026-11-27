# App Store localizations

Generated and length-checked. Paste each block into App Store Connect →
your app → App Store tab → the language menu next to the version (top right)
→ **Add Language**. Name, subtitle and description are per version; the
keywords and promotional text sit right below them.

**What gets indexed for search:** only name, subtitle and keywords. The
description and promotional text are for people, not for ranking.

**The app itself stays English.** Every localized description says so, so
nobody installs expecting a translated UI.

Apple's list of which languages each storefront shows:
https://developer.apple.com/help/app-store-connect/reference/app-store-localizations/
The USA storefront shows English (US) plus Arabic, Chinese (Simplified and
Traditional), French, Korean, Portuguese (Brazil), Russian, Spanish (Mexico)
and Vietnamese, which is why es-MX, pt-BR, fr-FR and ru also add search
surface in the US.

Limits: name 30 chars · subtitle 30 · keywords 100 **bytes** (Cyrillic,
accents and Japanese take 2–3 bytes each) · promotional text 170 · description 4000.



---

## en-US — English (U.S.) — primary, already live

*Shown in:* USA (main). Also the fallback for every storefront without a closer match.


**Name** (24/30)
```
Sustain: Focus & Stretch
```

**Subtitle** (25/30)
```
Back, Neck & Hip Mobility
```

**Keywords** (96/100 bytes)
```
pomodoro,timer,break,reminder,desk,posture,work,routine,pain,relief,exercise,sitting,remote,home
```

**Promotional text** (167/170)
```
Small flows for big glows. A focus timer that makes you move: 45 minutes of deep work, then a 2-minute follow-along floor mobility break. One payment, no subscription.
```

**Description:** unchanged — `store-listing/full-description.md`.


---

## en-GB — English (U.K.)

*Shown in:* UK, where it is the ONLY indexed language: once en-GB exists, UK search ignores the en-US keywords, so this field repeats the core set. Also a secondary language in Germany, Australia, France, Brazil and Mexico.


**Name** (24/30)
```
Sustain: Focus & Stretch
```

**Subtitle** (25/30)
```
Back, Neck & Hip Mobility
```

**Keywords** (96/100 bytes)
```
pomodoro,timer,break,reminder,desk,posture,work,routine,pain,relief,exercise,sitting,office,home
```

**Promotional text** (167/170)
```
Small flows for big glows. A focus timer that makes you move: 45 minutes of deep work, then a 2-minute follow-along floor mobility break. One payment, no subscription.
```

**Description:** same as en-US — `store-listing/full-description.md`.


---

## es-MX — Spanish (Mexico)

*Shown in:* Mexico, and indexed in the USA storefront. Keywords stay in English on purpose: in the US this field matches English queries, and the US is worth far more than Mexico for a $19.99 app.


**Name** (24/30)
```
Sustain: Focus & Stretch
```

**Subtitle** (27/30)
```
Movilidad: espalda y cadera
```

**Keywords** (96/100 bytes)
```
tech,rsi,ergonomic,spine,flexibility,wfh,burnout,shoulder,yoga,reset,stiff,chair,coder,developer
```

**Promotional text** (156/170)
```
Small flows for big glows. Un temporizador de enfoque que te pone en movimiento: 45 minutos de trabajo profundo y 2 minutos de movilidad guiada. Pago único.
```

**Description** (1267/4000)
```
¿Tus descansos se te van en el celular? Sustain es un temporizador de enfoque que te pone en movimiento.

Trabaja 45 minutos concentrado. Cuando termina el tiempo, recibes una notificación y tres ejercicios de movilidad en video para seguir en el piso: cuello, espalda alta, cadera y core. Dos minutos y de vuelta al trabajo.

MOVILIDAD REAL, NO "ESTIRAMIENTOS DE ESCRITORIO"
Cada ejercicio está grabado en el piso, sobre un tapete. Ideal si trabajas desde casa y tienes un poco de espacio.

CÓMO FUNCIONA
• Un toque para empezar 45 minutos de enfoque
• Notificación y vibración cuando toca moverse
• Cada video se repite con cuenta regresiva y una indicación breve
• Un sonido te avisa cuándo cambiar de ejercicio

18 EJERCICIOS EN TRES ZONAS
Cuello y espalda alta · Cadera · Cuerpo completo

GRATIS Y PRO
Gratis para siempre: enfoque de 45 minutos y descansos de 2 minutos con 6 ejercicios que rotan.
Pro, un solo pago y sin suscripción: duración de enfoque y descanso a tu medida, los 18 ejercicios, descansos por zona y racha de recuperación.

Sin cuenta y sin rastreo: todo se queda en tu dispositivo.
La app está en inglés.

Sustain es una app de bienestar, no un consejo médico. Si un movimiento te causa dolor, detente y consulta a un fisioterapeuta o médico.
```


---

## pt-BR — Portuguese (Brazil)

*Shown in:* Brazil, and indexed in the USA storefront.


**Name** (27/30)
```
Sustain: Foco e Alongamento
```

**Subtitle** (28/30)
```
Mobilidade: costas e quadril
```

**Keywords** (94/100 bytes)
```
pomodoro,timer,pausa,pescoço,postura,home office,trabalho,exercício,yoga,rotina,lembrete,dor
```

**Promotional text** (157/170)
```
Small flows for big glows. Um timer de foco que faz você se mexer: 45 minutos de trabalho profundo e 2 minutos de mobilidade guiada no chão. Pagamento único.
```

**Description** (1247/4000)
```
Suas pausas viram rolagem no celular? O Sustain é um timer de foco que faz você se mexer.

Trabalhe 45 minutos concentrado. Quando o tempo acaba, chega uma notificação e três exercícios de mobilidade em vídeo para acompanhar no chão: pescoço, parte alta das costas, quadril e core. Dois minutos e de volta ao trabalho.

MOBILIDADE DE VERDADE, NÃO "ALONGAMENTO DE MESA"
Todos os exercícios foram gravados no chão, em um tapete. Ideal para quem trabalha em home office e tem um pouco de espaço.

COMO FUNCIONA
• Um toque para começar 45 minutos de foco
• Notificação e vibração quando é hora de se mexer
• Cada vídeo repete com contagem regressiva e uma dica curta
• Um sinal sonoro avisa quando trocar de exercício

18 EXERCÍCIOS EM TRÊS ZONAS
Pescoço e costas · Quadril · Corpo inteiro

GRÁTIS E PRO
Grátis para sempre: foco de 45 minutos e pausas de 2 minutos com 6 exercícios em rodízio.
Pro, pagamento único e sem assinatura: duração de foco e pausa do seu jeito, todos os 18 exercícios, pausas por zona e sequência de recuperação.

Sem conta e sem rastreamento: tudo fica no seu aparelho.
O app está em inglês.

O Sustain é um app de bem-estar, não um conselho médico. Se algum movimento causar dor, pare e procure um fisioterapeuta ou médico.
```


---

## fr-FR — French

*Shown in:* France, and indexed in the USA storefront.


**Name** (28/30)
```
Sustain : Focus & Étirements
```

**Subtitle** (28/30)
```
Mobilité dos, nuque, hanches
```

**Keywords** (96/100 bytes)
```
pomodoro,minuteur,pause,posture,bureau,télétravail,travail,exercice,yoga,routine,assis,douleur
```

**Promotional text** (157/170)
```
Small flows for big glows. Un minuteur de concentration qui vous fait bouger : 45 minutes de travail, puis 2 minutes de mobilité guidée au sol. Achat unique.
```

**Description** (1306/4000)
```
Vos pauses finissent sur votre téléphone ? Sustain est un minuteur de concentration qui vous fait bouger.

Travaillez 45 minutes en profondeur. À la fin, une notification vous propose trois exercices de mobilité en vidéo, à suivre au sol : nuque, haut du dos, hanches et gainage. Deux minutes, puis retour au travail.

DE LA VRAIE MOBILITÉ, PAS DES « ÉTIREMENTS DE BUREAU »
Chaque exercice est filmé au sol, sur un tapis. Idéal si vous travaillez de chez vous et avez un peu de place.

COMMENT ÇA MARCHE
• Un geste pour lancer 45 minutes de concentration
• Notification et vibration quand il est temps de bouger
• Chaque vidéo tourne en boucle avec un compte à rebours et une consigne courte
• Un signal sonore indique quand changer d'exercice

18 EXERCICES EN TROIS ZONES
Nuque et haut du dos · Hanches · Corps entier

GRATUIT ET PRO
Gratuit pour toujours : sessions de 45 minutes et pauses de 2 minutes avec 6 exercices en rotation.
Pro, achat unique sans abonnement : durée de travail et de pause sur mesure, les 18 exercices, pauses ciblées par zone et suivi de série.

Pas de compte, pas de suivi : tout reste sur votre appareil.
L'app est en anglais.

Sustain est une app de bien-être, pas un avis médical. Si un mouvement provoque une douleur, arrêtez et consultez un kinésithérapeute ou un médecin.
```


---

## de-DE — German

*Shown in:* Germany (and Austria/Switzerland via German).


**Name** (23/30)
```
Sustain: Fokus & Dehnen
```

**Subtitle** (25/30)
```
Mobilität: Rücken & Hüfte
```

**Keywords** (97/100 bytes)
```
pomodoro,timer,pause,nacken,haltung,büro,homeoffice,arbeit,übung,yoga,sitzen,routine,stretching
```

**Promotional text** (158/170)
```
Small flows for big glows. Ein Fokus-Timer, der dich bewegt: 45 Minuten konzentriert arbeiten, dann 2 Minuten Mobility zum Mitmachen. Einmal zahlen, kein Abo.
```

**Description** (1180/4000)
```
Deine Pausen enden am Handy? Sustain ist ein Fokus-Timer, der dich in Bewegung bringt.

Arbeite 45 Minuten konzentriert. Danach kommt eine Mitteilung und drei Mobility-Übungen als Video zum Mitmachen auf dem Boden: Nacken, oberer Rücken, Hüfte und Core. Zwei Minuten, dann zurück an die Arbeit.

ECHTE MOBILITY, KEIN „SCHREIBTISCH-GEWACKEL“
Jede Übung ist auf dem Boden gefilmt, auf einer Matte. Ideal fürs Homeoffice mit etwas Platz.

SO FUNKTIONIERT'S
• Ein Tipp startet 45 Minuten Fokus
• Mitteilung und Vibration, wenn es Zeit für Bewegung ist
• Jedes Video läuft in Schleife mit Countdown und kurzem Hinweis
• Ein Signalton sagt dir, wann die nächste Übung kommt

18 ÜBUNGEN IN DREI ZONEN
Nacken & oberer Rücken · Hüfte · Ganzkörper

GRATIS UND PRO
Für immer gratis: 45 Minuten Fokus und 2-Minuten-Pausen mit 6 wechselnden Übungen.
Pro, einmalig und ohne Abo: eigene Fokus- und Pausenlänge, alle 18 Übungen, Pausen nach Zone und Serien-Tracking.

Kein Konto, kein Tracking: alles bleibt auf deinem Gerät.
Die App ist auf Englisch.

Sustain ist eine Wellness-App und keine medizinische Beratung. Wenn eine Bewegung schmerzt, hör auf und frag einen Physiotherapeuten oder Arzt.
```


---

## ru — Russian

*Shown in:* Indexed in the USA storefront; also shown to Russian-language devices in other countries.


**Name** (25/30)
```
Sustain: фокус и растяжка
```

**Subtitle** (30/30)
```
Мобильность спины, шеи и бёдер
```

**Keywords** (98/100 bytes)
```
помодоро,таймер,перерыв,осанка,зарядка,йога,удаленка
```

**Promotional text** (161/170)
```
Small flows for big glows. Таймер фокуса, который заставляет двигаться: 45 минут глубокой работы, потом 2 минуты мобильности на полу. Одна покупка, без подписки.
```

**Description** (1234/4000)
```
Перерывы уходят на ленту в телефоне? Sustain — таймер фокуса, который заставляет двигаться.

Работайте 45 минут сосредоточенно. Когда время выйдет, придёт уведомление и три упражнения на мобильность в видео — повторяйте на полу: шея, верх спины, бёдра и кор. Две минуты — и обратно к работе.

НАСТОЯЩАЯ МОБИЛЬНОСТЬ, А НЕ «РАЗМИНКА ЗА СТОЛОМ»
Каждое упражнение снято на полу, на коврике. Подходит тем, кто работает из дома и может выделить немного места.

КАК ЭТО РАБОТАЕТ
• Одно касание — и 45 минут фокуса пошли
• Уведомление и вибрация, когда пора двигаться
• Каждое видео идёт по кругу с обратным отсчётом и короткой подсказкой
• Звуковой сигнал подскажет, когда переходить к следующему упражнению

18 УПРАЖНЕНИЙ В ТРЁХ ЗОНАХ
Шея и верх спины · Бёдра · Всё тело

БЕСПЛАТНО И PRO
Бесплатно навсегда: фокус 45 минут и перерывы по 2 минуты с 6 упражнениями по очереди.
Pro — одна покупка без подписки: своя длина фокуса и перерыва, все 18 упражнений, перерывы по зонам и серии восстановления.

Без аккаунта и слежки: всё хранится на устройстве.
Интерфейс приложения на английском.

Sustain — приложение для самочувствия, а не медицинская консультация. Если движение вызывает боль, остановитесь и обратитесь к физиотерапевту или врачу.
```


---

## ja — Japanese — have a native speaker read it before publishing

*Shown in:* Japan (one of the highest-paying App Store markets).


**Name** (17/30)
```
Sustain: 集中とストレッチ
```

**Subtitle** (14/30)
```
首・背中・股関節のモビリティ
```

**Keywords** (81/100 bytes)
```
ポモドーロ,タイマー,休憩,姿勢,在宅,作業,ヨガ,柔軟,運動,腰
```

**Promotional text** (77/170)
```
Small flows for big glows. 動きたくなる集中タイマー。45分の集中のあと、床でできる2分間のモビリティ。買い切りでサブスクなし。
```

**Description** (551/4000)
```
休憩がスマホのスクロールで終わっていませんか？Sustainは、体を動かしたくなる集中タイマーです。

45分間集中して作業。時間になると通知が届き、床で一緒にできる3つのモビリティ動画が始まります。首、背中の上部、股関節、体幹。2分で作業に戻れます。

デスクでの軽いストレッチではなく、本物のモビリティ
すべてのエクササイズはマットの上で撮影しています。在宅勤務で少しスペースがある方に最適です。

使い方
• ワンタップで45分の集中スタート
• 動く時間になると通知とバイブレーション
• 各動画はカウントダウンと短いコツ付きでループ再生
• 次の動きに移るタイミングは音でお知らせ

3つのゾーン、18種類のエクササイズ
首・背中の上部 · 股関節 · 全身

無料版とPro
ずっと無料：45分の集中と2分の休憩、6種類のエクササイズをローテーション。
Pro（買い切り・サブスクなし）：集中と休憩の長さを自由に設定、18種類すべて、ゾーン別の休憩、継続記録。

アカウント不要、トラッキングなし。データはすべて端末に保存されます。
アプリは英語表示です。

Sustainはウェルネスアプリであり、医療アドバイスではありません。痛みを感じたら中止し、理学療法士または医師にご相談ください。
```
