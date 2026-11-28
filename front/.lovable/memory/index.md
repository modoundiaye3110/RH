# Project Memory

## Core
Light + dark theme via ThemeContext (mounted in main.tsx). `.dark` HSL tokens in index.css. ThemeToggle (lune/soleil) in every layout header.
Light theme: blue primary #2563EB, white cards, slate text. Dark theme: deep navy #0B1220 bg, #111827 cards, #3B82F6 primary.
Plus Jakarta Sans headings, Inter body. All data mocked via localStorage + mockApi.ts.
4 roles: ADMIN, RH, MANAGER, EMPLOYE with separate sidebars and layouts.
Manager↔Employee messaging at /manager/messagerie and /employe/messagerie. RH manager assignment at /rh/affectation-managers. Messages via mockApi (sendMessage, getConversation, markMessageRead, updateEmployeManager).

## Memories
- [Color tokens](mem://design/color-tokens) — Dark navy + gold/silver semantic palette (legacy reference)
