# Research Assistant

AI-powered text summarization and topic suggestion tool. Select text on any webpage, click the extension icon, and get instant summaries or related topics via Google Gemini.

## Prerequisites

- **Java 26** (set in `pom.xml`)
- **Maven** wrapper included (`./mvnw`)
- **Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

## Quick start

```powershell
$env:GEMINI_KEY = "your-key-here"
./mvnw spring-boot:run
```

The backend starts on `http://localhost:8080`.

## Configuration

Set your Gemini API key in the environment variable `GEMINI_KEY`. The model endpoint is configured in `src/main/resources/application.properties`:

```properties
gemini.api.url = https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=
gemini.api.key = ${GEMINI_KEY}
```

If the model `gemini-flash-latest` returns 503, update it to `gemini-1.5-flash`.

## API

### POST /api/research/process

| Body | Action |
|------|--------|
| `{"content": "...", "operation": "Summarize"}` | Summarizes the text |
| `{"content": "...", "operation": "Suggest"}` | Suggests related topics |

Example:
```bash
curl -X POST http://localhost:8080/api/research/process \
  -H "Content-Type: application/json" \
  -d '{"content": "Spring Boot makes it easy to create stand-alone applications.", "operation": "Summarize"}'
```

## Chrome Extension

The `Extention/` directory contains a Chrome extension that connects to the backend.

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `Extention/` folder
4. Click the extension icon to open the side panel
5. Select text on any page, then click **Summarize** or **Suggest**

The extension auto-populates selected text from the active tab when the panel opens.

## Project structure

```
├── Extention/                   # Chrome extension (side panel)
│   ├── manifest.json
│   ├── background.js            # Service worker
│   ├── sidepanel.html
│   ├── sidepanel.css            # Dark glassmorphism theme
│   └── sidepanel.js
├── src/main/java/com/adityababar/app/
│   ├── EmailasistantApplication.java
│   ├── ResearchController.java  # REST API endpoint
│   ├── ResearchRequest.java     # Request DTO
│   ├── ResearchService.java     # Gemini API client
│   └── GeminiResponse.java      # Response DTO
├── src/main/resources/
│   └── application.properties
├── pom.xml
└── AGENTS.md                    # AI assistant instructions
```

## Running tests

```powershell
./mvnw test
```

A single Spring Boot context-load test is included.

## Stack

- **Spring Boot 4.1.0** / **Java 26**
- **WebClient** (reactive) for Gemini API calls
- **Lombok** for boilerplate reduction
- **Chrome Extensions MV3** with `sidePanel` API
- No database — pure REST proxy to Gemini
