---
description: "Push-Nachricht bei passendem Wind an der NATO-Rampe: einschalten, einstellen, was gespeichert wird und was tun, wenn nichts ankommt."
---

# Wind-Alarm

Du bekommst eine Push-Nachricht aufs Handy, wenn der Wind aus dem **grünen Bereich** (20–80°,
Nord-Ost) kommt und mindestens so stark ist wie eingestellt.

## Einschalten

1. Die App [installieren](installieren.md) (auf dem iPhone Pflicht, auf Android empfohlen).
2. Einstellungen → **Push-Nachricht aufs Handy** einschalten.
3. Die Frage des Browsers nach Benachrichtigungen mit **Erlauben** beantworten.
4. Mit **Testnachricht senden** prüfen, ob Benachrichtigungen angezeigt werden. Die Nachricht
   entsteht auf dem Gerät und prüft den Server nicht.

## Einstellungen

| Einstellung | Bedeutung | Standard |
|---|---|---|
| **Ab Windstärke** | Mindest-Mittelwind, 6 bis 25 kn (in deiner Einheit angezeigt) | 12 kn |
| **Nur tagsüber** | nur zwischen Sonnenauf- und -untergang | an |
| **Höchstens** | „1× am Tag“ oder „alle 3 h“, solange der Wind passt | 1× am Tag |
| **Auch bei Vorhersage** | ab 18 Uhr einmal eine Nachricht, wenn morgen zwischen 7 und 20 Uhr Nord-Ost ab deiner Schwelle angesagt ist; kommt am selben Tag auch eine zum aktuellen Wind, nennt die neuere beides | aus |

## Wie die Prüfung abläuft

Alle 30 Minuten prüft der Server den neuesten METAR. Eine Nachricht kommt, wenn:

- die Messung jünger als 75 Minuten ist,
- der Wind aus 20–80° kommt und mindestens deine Schwelle erreicht,
- es hell ist (bei „Nur tagsüber“),
- seit der letzten Nachricht genug Zeit vergangen ist.

Sie sieht so aus: **„17 kn, Böen 24 kn aus 050° · METAR 15:50 Uhr“**, beim Vorhersage-Alarm:
**„13–17 Uhr, bis 20 kn aus 045° (Vorhersage)“**.

Klappt etwas nicht, versuchen es die nächsten Läufe erneut:

- Nimmt der Push-Dienst eine Nachricht zum aktuellen Wind vorübergehend nicht an, gibt es bis zu drei
  Versuche, solange der Wind passt.
- Die Vorhersage wird bis 21 Uhr nachgeholt, auch wenn das Wettermodell nicht erreichbar war.

> [!NOTE]
> Zwischen Windaufkommen und Nachricht können bis zu etwa 30 Minuten liegen: So oft erscheint der
> METAR.

## Datenschutz

Der Server speichert die Push-Adresse deines Browsers, die Alarm-Einstellungen mit Windeinheit, wann
zuletzt eine Nachricht kam, die Texte dieses Tages und wie oft der Versand heute fehlschlug. Kein Name, keine E-Mail, kein Standort.

Schaltest du den Alarm aus, meldet die App dein Gerät ab. Ist der Server nicht erreichbar, bleibt der
Alarm an und die App sagt es. Löschst du die App, wird der Eintrag
entfernt, sobald der Push-Dienst das Gerät als abgemeldet meldet.

## Es kommt nichts an

**Testnachricht kommt nicht:** Benachrichtigungen für App oder Browser in den Systemeinstellungen
erlauben. Auf dem iPhone die installierte App verwenden.

**Testnachricht kommt, Alarm nicht:**

- Kam der Wind wirklich aus 20–80° und über der Schwelle? Zum Ausprobieren die Schwelle kurz niedrig
  stellen.
- Ist „1× am Tag“ für heute verbraucht?
- Alarm aus- und wieder einschalten, das meldet das Gerät neu an. Ist der Alarm an und sind
  Benachrichtigungen erlaubt, meldet die App es auch bei jedem Öffnen neu an.

**Schalter lässt sich nicht einschalten:** Die Meldung darunter nennt den Grund, etwa dass der Browser
keine Push-Nachrichten kann.
