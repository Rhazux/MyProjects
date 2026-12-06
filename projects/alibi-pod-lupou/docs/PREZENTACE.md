# Ukázka pro třídu

Otevřete [místní aplikaci](http://127.0.0.1:3000) po dokončení [návodu ke spuštění](../README.md#spusteni).

![Pracovní plocha připravená na živou ukázku.](images/pracovni-plocha.png)

1. Vyberte **Odchod z knihovny**. Přečtěte nahlas obě věty a nechte třídu odhadnout verdikt. Klikněte na **Prověřit výpověď**. Svědek tvrdí, že po šesté neodešel. Kamera zachytila právě jeho odchod ve 18:20.
2. Vyberte **Osoba na záznamu**. Zeptejte se, co se změnilo. Klikněte znovu a ukažte zvýraznění údaje o osobě. Přesný čas sám o sobě neurčí její totožnost.
3. Vyberte **Čas odchodu** a znovu spusťte prověření. Tentokrát svědek i kamera uvádějí stejnou událost a čas. Přečtěte doplňující otázku.
4. Přepište jedno slovo ve výpovědi. Starý výsledek zmizí. Vlastní případ se vyhodnotí až při dalším kliknutí.

![Verdikt, vysvětlení, přesné citace a doplňující otázka pro případ Osoba na záznamu.](images/vysledek.png)

**Jak to vysvětlit vlastními slovy:** „Prohlížeč odešle dvě věty na můj server. Ten použije můj lokální API klíč a požádá model o porovnání. Model vybírá verdikt a navrhuje otázku. Kód zkontroluje odpověď a ověří, že zvýrazněná slova byla opravdu ve vstupu.“

[Cesta požadavku v kódu](ARCHITEKTURA.md) · [Zpět na projekt](../README.md)
