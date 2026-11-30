# Navigation, PWA and Logout

## Description

Routes between static pages, provides soft navigation/PWA caching, guards protected pages and safely signs out after pending cloud sync settles.

## Flowchart

```mermaid
flowchart TD
 A([Enter or navigate]) --> B{Protected route?}
 B -->|No| C[Render public page; apply service worker rules] --> Z([End])
 B -->|Yes| D[Hide page; load Supabase session and profile]
 D --> E{Approved account?}
 E -->|No| F[Redirect/show status or recovery] --> Z
 E -->|Yes| G{Admin route requires admin?}
 G -->|Yes, role not admin| H[Deny/redirect] --> Z
 G -->|Allowed| I[Render role workspace]
 G -->|No| I
 I --> J{Logout requested?}
 J -->|No| K[Navigate modules] --> I
 J -->|Yes| L[Wait for pending CloudSync]
 L --> M{Pending or sync error?}
 M -->|Yes| N[Keep session; prompt retry sync] --> I
 M -->|No| O[Supabase Auth signOut; clear private cache; login] --> Z
```
