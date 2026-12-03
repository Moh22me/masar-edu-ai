Put your real regulation / study-plan documents here (.txt or .pdf) and load them with:
  python manage.py ingest-docs data/docs/your-bylaw.txt --title "Credit-Hour Bylaw"
Use a form feed character (or a PDF) to separate pages so page numbers are cited correctly.
Remove the SAMPLE chunks afterwards if you no longer want them (python manage.py reset-db wipes everything).
