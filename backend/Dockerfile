# Wybieramy oficjalny obraz Pythona
FROM python:3.11-slim

# Ustawiamy katalog roboczy w kontenerze
WORKDIR /app

# Kopiujemy plik requirements.txt i instalujemy zależności
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Kopiujemy cały kod aplikacji do kontenera
COPY app.py .

# Otwieramy port 5000 na zewnątrz kontenera
EXPOSE 5000

# Komenda uruchamiająca serwer Flask
CMD ["python", "app.py"]
