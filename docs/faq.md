---
description: Kurze Antworten zu Kosten, iPhone, Abweichungen beim Wind, grünem Bereich, Strömung, eigenem Spot und alten Werten.
---

# Häufige Fragen

## Was kostet die App?

Nichts. Ein privates, nicht-kommerzielles Projekt ohne Werbung und Tracking.

## Funktioniert der Wind-Alarm auf dem iPhone?

Ja, ab iOS 16.4, aber nur aus der [installierten App](installieren.md).

## Warum ist der Wind am Spot anders als in der App?

Gemessen wird am Flughafen, einige Kilometer entfernt. Gelände und Wasser verändern den Wind am Spot;
die App schätzt ihn nicht.

## Warum ist ausgerechnet Nord-Ost grün?

Nord-Ost ist am Spot die beste Windrichtung, deshalb ist 20–80° grün markiert. Eine Bewertung wie
„gut“ oder „schlecht“ gibt die App bewusst nicht ab.

## Wie genau ist die Strömung?

Nur grob, für den Vergleich zwischen Tagen reicht sie ([Rechnung](datenquellen.md#strömung)).

## Woher kommen die Farben der Vorhersage?

Es ist die Farbskala von Windfinder, damit du die Balken wie gewohnt liest
([mehr](datenquellen.md#vorhersage)).

## Kann ich die App für meinen eigenen Spot nutzen?

Ja, der Quellcode ist frei (MIT). Flughafen, Position, grüner Bereich und Pegel sind wenige
[Konstanten](entwicklung.md#einen-anderen-spot-einstellen).

## Die App zeigt alte Werte oder hängt. Was tun?

Einstellungen → **App zurücksetzen**. Steht oben **Veraltet**, ist der letzte METAR älter als 90
Minuten; das kommt nachts gelegentlich vor.
