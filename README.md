<div align="center">

  # 🩸 PulseAid — Blood Donation & Donor Coordination Platform
  
  **Clinical Clarity • Human Warmth • Zero-Brokerage Emergency Coordination Across Bangladesh**

  [![Next.js](https://img.shields.io/badge/Frontend-Next.js%20App%20Router-111827?style=for-the-badge&logo=next.js&logoColor=white)](#)
  [![Express](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-0f766e?style=for-the-badge&logo=node.js&logoColor=white)](#)
  [![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-15803d?style=for-the-badge&logo=mongodb&logoColor=white)](#)
  [![UX System](https://img.shields.io/badge/Design-Clinical%20Crimson-93000B?style=for-the-badge)](#1-visual-language--design-tokens)

  <p align="center">
    <a href="#1-visual-language--design-tokens">Design Tokens</a> •
    <a href="#2-information-architecture--role-portals">Portals & IA</a> •
    <a href="#3-shared-my-activity-experience-volunteer--admin">My Activity</a> •
    <a href="#4-core-ux-guardrails">UX Guardrails</a> •
    <a href="#5-moderation--messaging-flows">Flows</a>
  </p>

</div>

---

## Overview

**PulseAid** is a blood donation and emergency donor-coordination platform engineered for **patients, voluntary donors, field volunteers, and platform administrators** across Bangladesh. The UX pairs urgent clinical legibility with calm editorial restraint—prioritizing fast scanning of blood groups, hospital locations, and real-time availability without visual noise[cite: 1].

---

## 1. Visual Language & Design Tokens

### Typography Stack
| Role | Font Family | Usage & Polish |
| :--- | :--- | :--- |
| **Display & Headings** | `Mulish` | High-clarity headlines, hero hooks, and page titles |
| **Body & Controls** | `Instrument Sans` | Dense UI controls, forms, navigation, and chat threads |
| **Monospace Data** | `Spline Sans Mono` | Blood group pills (`O+`, `AB-`), bag counts, dates, and timestamps with `tabular-nums` |

### Color & Status System
- **Primary Brand Accent:** Clinical Crimson (`#93000B`) reserved for high-intent CTAs (`Create Request`, `Send Message`, `New Live Post`) and active nav indicators.
- **Surface & Borders:** Warm Alabaster (`#FFF8F7`) and Pure White (`#FFFFFF`) paired with crisp `1px` hairline borders (`#E4BEB9`) instead of heavy drop shadows.
- **Semantic States:**
  - `success` — Done / Completed / Available
  - `warning` — Open / Paused
  - `info` — Donor / Volunteer metadata
  - `error` — Urgent / Canceled / Delete[cite: 1]

---

## 2. Information Architecture & Role Portals

### 🌐 Public Discovery
- **Home:** Hero urgent CTA, Live Availability preview, urgent blood requests, blood camp highlights, and urgent coordination form.
- **Blood Donation Requests & Details:** Filterable emergency requests with hospital, district, and direct donor acceptance flow.
- **Live Availability Posts & Details:** Real-time donor availability cards with scannable headings and quick contact actions.
- **Dedicated Reference Pages:** Search Donors, Compatibility Guide, Safety Guide, Privacy & Verification, Medical Advisor, and Funding—kept outside primary navbar clutter[cite: 1].

### 🩸 Donor Portal
- **Navigation:** `Dashboard`, `My Donation Requests`, `My Donations`, `Create Request`, `Blood Camps`, `Important Notices`, `Messages`, `Reports`, `Profile`.
- **Messaging (`Donor → Volunteer Only`):** Equal-height two-pane layout (`My Chats` / `All Volunteers` tabs + search + internal 4-card scroll) for direct volunteer outreach without full-page scrolling[cite: 1].

### 🤝 Volunteer Portal
- **Navigation:** `Dashboard`, `All Blood Requests`, `Camp Announcements`, `Important Notices`, `My Activity`, `Messages`, `Reports`, `Profile`.
- **Messaging Suite:**
  - **Donor & Admin Channel:** 3 segmented tabs (`My Chats`, `Donors`, `Admins`) + search + equal-height scrollable thread box to reply to donors or message admins by full name.
  - **Public Messages Inbox:** Read-only queue for Home urgent coordination inquiries with one-click promotion to **Important Notices** or **Mark Reviewed**[cite: 1].

### 🛡️ Admin Portal
- **Navigation:** `Dashboard`, `All Users`, `All Blood Requests`, `My Activity`, `Messages`, `Reports`, `Profile`.
- **Messaging (`Volunteer → Admin Channel`):** 2 segmented tabs (`My Chats`, `All Volunteers`) + search + equal-height scrollable thread container[cite: 1].

---

## 3. Shared `My Activity` Experience (Volunteer & Admin)

`/dashboard/my-activity` consolidates Volunteer and Admin self-service workflows into a single role-aware route to prevent UI/logic duplication[cite: 1]:

- **Quick Actions (Top-Right):** `+ Create Request` and `+ New Live Post`.
- **Tabs:**
  1. **My Requests:** User-created requests (`Edit`, `Mark Done`, `Cancel`, `Delete`).
  2. **My Live Posts:** User-created availability posts (`Edit`, `Delete`).
  3. **Accepted Donations:** Requests accepted as a donor (`View`, `Mark Completed`, `Cancel`).
- **Ownership Guard:** Every `PATCH` and `DELETE` route invoked from `My Activity` enforces `req.user.id === doc.createdBy` on the server, keeping global Admin moderation endpoints strictly separate[cite: 1].

---

## 4. Core UX Guardrails

| Guardrail | Specification | Why It Matters |
| :--- | :--- | :--- |
| **Zero-Scroll Desktop Messaging** | Equal fixed height (`lg:h-[490px]`) + internal `overflow-y-auto` after 4 cards | Composer bar stays pinned and reachable |
| **Progressive Disclosure** | Cards show blood group, status, hospital/district, timestamp & primary actions | Full edits stay inside focused modals/views |
| **3-Step Report Moderation** | Donor report → Volunteer check (`Pending Check` → `Forwarded`) → Admin action (`Block User` / `Dismiss`) | Auditable trust & safety escalation |
| **Responsive Parity** | `1280px` persistent `260px` sidebar → `390px` slide-over drawer & single-column stack | Zero layout break across viewports |

---

## 5. Moderation & Messaging Flows

```text
Public Coordination Form ──► Volunteer Inbox ──► Promote to Notice / Mark Reviewed
Donor Report             ──► Volunteer Check ──► Admin (Block User / Dismiss)
Donor / Volunteer / Admin ──► Scoped Channel ──► Pinned Composer + Scrollable Thread
```[cite: 1]
