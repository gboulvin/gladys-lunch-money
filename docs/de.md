# Lunch Money

Behalten Sie Ihr [Lunch Money](https://lunchmoney.app)-Budget in Gladys im Blick: Monatszahlen, Kontostände, Warnungen und ein Dashboard-Widget. Die Integration liest Ihre Daten nur, über die Cloud-API von Lunch Money.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Lunch Money** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie in Lunch Money **Settings > Developers** und erstellen Sie ein Zugriffstoken. Fügen Sie es im Tab **Konfiguration** der Integration bei **API-Schlüssel** ein, speichern Sie und klicken Sie auf **Verbindung testen**. Das Aktualisierungsintervall (mindestens 5 Minuten, Standard 15) legt fest, wie oft Lunch Money gelesen wird.

## Geräte

Öffnen Sie den Tab **Erkennung** und fügen Sie das Gerät **Lunch Money budget** hinzu. Es liefert vier schreibgeschützte Werte: Budgetiert, Ausgegeben und Verbleibend für den laufenden Monat (nur Kategorien mit Budget, in Ihrer Hauptwährung) sowie den Nettosaldo Ihrer Konten (Kredit- und Darlehenskonten zählen negativ). Sobald Lunch Money gelesen wurde, werden die Werte im eingestellten Intervall aktualisiert.

## Szenen und Dashboards

**Auslöser**: _Budget überschritten_ (eine Kategorie überschreitet ihr Monatsbudget; optionaler Kategoriefilter; Variablen `category`, `budgeted`, `spent`) und _Neue zu prüfende Transaktionen_ (Variablen `count`, `new_count`). Sie lösen aus, wenn sich die Lage ändert, nie bei jeder Aktualisierung.

**Aktion**: _Budget aktualisieren_ liest Lunch Money sofort und gibt `remaining`, `spent`, `over_budget_count` und `uncleared_count` an die folgenden Aktionen der Szene weiter.

**Widget**: _Budgetübersicht_ zeigt Restbudget, Nettosaldo, Kategorien über Budget, zu prüfende Transaktionen und eine Schaltfläche _Aktualisieren_.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-lunch-money/issues). Veröffentlichen Sie niemals Ihren API-Schlüssel.
