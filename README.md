# ChipLab

An interactive learning platform for digital IC design.

## Features

- Verilog coding exercises with online simulation
- Waveform viewer for debugging
- AI-powered code review and tutoring
- Progressive curriculum from basics to advanced

## Quick Start

```bash
docker-compose up
```

Visit `http://localhost:3000`

## Tech Stack

- **Frontend**: React + Vite + Monaco Editor
- **Backend**: Python FastAPI
- **Simulation**: Icarus Verilog (sandboxed in Docker)
- **AI**: Claude API
- **Database**: PostgreSQL

## Project Structure

```
chiplab/
├── frontend/          # React frontend
├── backend/           # Python FastAPI backend
├── problems/          # Problem sets (YAML)
├── docs/              # Learning materials
├── docker/            # Docker configuration
└── .github/           # CI/CD workflows
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT
