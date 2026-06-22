# AGENTS.md

## Quick start

```powershell
$env:GEMINI_KEY = "your-key"
./mvnw spring-boot:run         # run app on :8080
./mvnw test                    # run all tests
./mvnw test -Dtest=EmailasistantApplicationTests  # single test
```

`./mvnw` is the entrypoint (wrapper jar is gitignored; run `mvn -N wrapper:wrapper` if missing).

## Stack

- **Spring Boot 4.1.0** with **Java 26** (target in `pom.xml`)
- Both `webflux` + `webmvc` starters are pulled in. The app uses `WebClient` (WebFlux) at runtime.
- **Lombok** enabled — annotation processor configured in `maven-compiler-plugin`.

## API

| Method | Path | Body | Action |
|--------|------|------|--------|
| POST | `/api/research/process` | `{"content":"...", "Operation":"Summarize"}` | Summarize text |
| POST | `/api/research/process` | `{"content":"...", "Operation":"Suggest"}` | Suggest related topics |

- `Operation` field is **capital O** (JSON key `"Operation"`).
- CORS: `@CrossOrigin(origins = "*")` — wide open.

## Gemini API

- Endpoint: `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=`
- Key loaded from env var `GEMINI_KEY`.
- Config at `src/main/resources/application.properties`.

## Known bug

`src/main/java/com/adityababar/app/ResearchService.java` imports `tools.jackson.databind.ObjectMapper` which will not compile. The correct import is `com.fasterxml.jackson.databind.ObjectMapper`.

## Structure

```
src/main/java/com/adityababar/app/
  EmailasistantApplication.java   -- @SpringBootApplication entrypoint
  ResearchController.java         -- POST /api/research/process
  ResearchRequest.java            -- DTO with content + Operation
  ResearchService.java            -- Gemini API orchestration + prompt builder
  GeminiResponse.java             -- Nested DTOs for Gemini JSON response
```
