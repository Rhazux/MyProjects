# Přidání projektu

1. V [projects](../projects/) vytvořte složku s krátkým názvem psaným malými písmeny bez diakritiky. Slova oddělte pomlčkou, například `alibi-pod-lupou`.
2. Přidejte zdrojový kód, potřebný lockfile a testy. Do vlastního README napište účel, ověřenou verzi nástrojů, přesné příkazy ke spuštění a ukázku výsledku.
3. Konfiguraci popište v README. Pro tajné hodnoty přidejte prázdné položky do `.env.example`. Před commitem ověřte `git check-ignore cesta/k/projektu/.env` a projděte připravené soubory.
4. Do `docs/images/` uložte skutečný snímek aplikace na fiktivních datech. Před odesláním ho otevřete a zkontrolujte, co čtenář uvidí. Do dokumentace ho vložte s popisným alternativním textem.
5. Přidejte záznam do [přehledu portfolia](../README.md) a použijte relativní odkazy. V čistém klonu ověřte instalaci, testy a odkazy. Podle technologie přidejte kontrolu do GitHub Actions.
