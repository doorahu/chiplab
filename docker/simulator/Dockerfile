FROM python:3.11-slim

RUN apt-get update && apt-get install -y iverilog && rm -rf /var/lib/apt/lists/*

WORKDIR /sim

CMD ["tail", "-f", "/dev/null"]
