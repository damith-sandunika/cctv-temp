# Lumina Project: 5-Member Work Breakdown, Git Strategy & Code Review Guide

> **Project Name:** SL Solutions - Service & Inventory Management Portal (Lumina)  
> **Course / Client:** University of Moratuwa - Level 2 Software Project / SL Solutions (PVT) LTD  
> **Architecture:** Spring Boot 3.x (Java 17) + React 19 / Vite + Tailwind CSS + PostgreSQL + Zustand  
> **Code Modularization Status:** All components strictly under 100 lines per file. 0 lint warnings, 0 build errors.

---

## 1. Team Responsibilities Breakdown (Members 1 - 5)

Each team member is assigned a dedicated functional domain and isolated files to prevent merge conflicts.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PROJECT MANAGER / MAIN REPO                     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
       ┌──────────────┬─────────────┼─────────────┬──────────────┐
       │              │             │             │              │
   Member 1       Member 2      Member 3      Member 4       Member 5
  (Auth & Client) (Technician)   (Admin)    (Super Admin &  (Backend & DB)
                                              Layout UI)
```

---

### Member 1: Authentication & Client Portal
- **Git Branch:** `feature/auth-and-client-portal`
- **Assigned Frontend Directories & Files:**
  - `src/pages/auth/LoginPage.tsx`
  - `src/components/auth/*` (`LoginForm.tsx`, `LoginFormInputs.tsx`, `StaffLoginPills.tsx`, `LoginHero.tsx`, `LoginHeroFeatureCards.tsx`)
  - `src/pages/client/*` (`ClientDashboardPage.tsx`, `MyProductsPage.tsx`, `ClientServiceRequestsPage.tsx`, `ClientRequestProductPage.tsx`)
  - `src/components/client/dashboard/*` (`ClientWelcomeBanner.tsx`, `ClientMetricsGrid.tsx`, `ClientProductsSection.tsx`, `ClientTicketsTable.tsx`, `ClientTicketDetailDrawer.tsx`)
  - `src/components/client/products/*` (`ProductSummaryCards.tsx`, `ProductFilterBar.tsx`, `ProductCardItem.tsx`, `ProductDetailDrawer.tsx`)
  - `src/components/client/service-request/*` (`ServiceStepIndicator.tsx`, `Step1ProductSelect.tsx`, `Step2IssueDetails.tsx`, `Step3SupportingInfo.tsx`, `Step4ReviewSubmit.tsx`, `ClientTicketsList.tsx`)
  - `src/components/client/product-request/*` (`ProductRequestStepIndicator.tsx`, `SelectProductsStep.tsx`, `SelectProductCard.tsx`, `RequestDetailsStep.tsx`, `RequestReviewStep.tsx`, `ClientRequestsHistoryTable.tsx`)
- **Key Responsibilities:**
  - Login authentication flow, 1-click staff quick switcher, role switching, JWT storage, customer self-service dashboard.
  - Multi-step customer service ticket wizard and product expansion order forms.

---

### Member 2: Technician Operations Portal
- **Git Branch:** `feature/technician-portal`
- **Assigned Frontend Directories & Files:**
  - `src/pages/technician/TechnicianDashboardPage.tsx`
  - `src/pages/technician/TechnicianOngoingWorksPage.tsx`
  - `src/pages/technician/TechRequestProductPage.tsx`
  - `src/pages/technician/TechnicianHistoryOfWorkPage.tsx`
  - `src/components/technician/*` (`TechnicianWelcomeBanner.tsx`, `TechnicianMetricsGrid.tsx`, `TechnicianScheduleWidget.tsx`, `TechnicianLowStockWidget.tsx`, `TechnicianOngoingJobsTable.tsx`, `OngoingJobActionDrawer.tsx`, `TechnicianHistoryTable.tsx`)
- **Key Responsibilities:**
  - Field technician operations: view dispatch schedule, start jobs, complete repairs, log findings, and submit service reports.
  - Request spare parts directly from the central warehouse.

---

### Member 3: Administrator Portal
- **Git Branch:** `feature/admin-portal`
- **Assigned Frontend Directories & Files:**
  - `src/pages/admin/*` (`AdminDashboardPage.tsx`, `AdminTicketsPage.tsx`, `AdminProductRequestsPage.tsx`, `AdminTechniciansPage.tsx`, `AdminClientsPage.tsx`, `AdminProductsPage.tsx`, `AdminTechnicalReportsPage.tsx`, `AdminAdminsPage.tsx`)
  - `src/components/admin/dashboard/*` (`AdminDashboardStats.tsx`, `AdminLowStockAlerts.tsx`, `AdminTechniciansStatus.tsx`, `AdminQuickActionsBar.tsx`)
  - `src/components/admin/tickets/*` (`AdminTicketFilterBar.tsx`, `AdminTicketsTable.tsx`, `AssignTechnicianDrawer.tsx`)
  - `src/components/admin/inventory/*` (`InventoryStatsCards.tsx`, `InventoryProductTable.tsx`, `AddProductDrawer.tsx`, `StockAdjustModal.tsx`)
  - `src/components/admin/technicians/*` (`TechnicianListTable.tsx`, `AddTechnicianDrawer.tsx`)
  - `src/components/admin/clients/*` (`ClientListTable.tsx`, `AddClientDrawer.tsx`)
  - `src/components/admin/requests/*` (`AdminProductRequestsTable.tsx`, `ReviewRequestDrawer.tsx`)
- **Key Responsibilities:**
  - Central operational dispatch: Assign tickets to technicians (with AI Suggest), review part requests, adjust warehouse stock, and register clients/technicians.

---

### Member 4: Super Admin Portal, Global Layout & System Navigation
- **Git Branch:** `feature/superadmin-and-layout`
- **Assigned Frontend Directories & Files:**
  - `src/config/navigationConfig.ts`
  - `src/components/layout/*` (`DashboardLayout.tsx`, `Sidebar.tsx`, `TopHeader.tsx`, header and sidebar subcomponents)
  - `src/components/common/*` (`StatCard.tsx`, `StatusBadge.tsx`, `RatingStars.tsx`, `FilterTabs.tsx`, `SearchInput.tsx`, `DataTablePagination.tsx`, `SlideOverDrawer.tsx`, `PageTitleSection.tsx`)
  - `src/routes/AppRoutes.tsx`, `src/routes/ProtectedRoute.tsx`
  - `src/pages/super-admin/*` (`SuperAdminDashboardPage.tsx`, `SuperAdminTicketsPage.tsx`, `SuperAdminProductRequestsPage.tsx`, `SuperAdminTechniciansPage.tsx`, `SuperAdminClientsPage.tsx`, `SuperAdminProductsPage.tsx`, `SuperAdminTechnicalReportsPage.tsx`, `SuperAdminAdminsPage.tsx`, `SuperAdminSettingsPage.tsx`)
- **Key Responsibilities:**
  - Global responsive layout, sidebar role navigation, security routes, reusable UI design system primitives, and super admin governance.

---

### Member 5: Backend REST API, Database & Security
- **Git Branch:** `feature/backend-api-services`
- **Assigned Backend Directories & Files:**
  - `backend/src/main/java/com/lumina/backend/LuminaBackendApplication.java`
  - `backend/src/main/java/com/lumina/backend/config/*` (`SecurityConfig.java`, `DataInitializer.java`, `CorsConfig.java`)
  - `backend/src/main/java/com/lumina/backend/controller/*` (`AuthController.java`, `TicketController.java`, `ProductController.java`, `ProductRequestController.java`, `TechnicianReportController.java`, `HealthController.java`)
  - `backend/src/main/java/com/lumina/backend/model/*` (`User.java`, `ERole.java`, `ServiceTicket.java`, `Product.java`, `ProductRequest.java`, `TechnicianReport.java`, `TicketStatus.java`, `TicketPriority.java`)
  - `backend/src/main/java/com/lumina/backend/repository/*` (`UserRepository.java`, `TicketRepository.java`, `ProductRepository.java`, `ProductRequestRepository.java`, `TechnicianReportRepository.java`)
  - `backend/src/main/resources/application.properties`, `application-dev.properties`
- **Key Responsibilities:**
  - Spring Boot 3 REST API, PostgreSQL / H2 database connectivity, Spring Security with JWT tokens, BCrypt password hashing, and database seeding.

---

## 2. Base Role Login Accounts

Sign in at `http://localhost:5173/login` with your assigned portal account, or register a new customer via **Create a Client account**:

| Portal / Role | Username | Password | Role Authority |
|:---|:---|:---|:---|
| **Super Admin** | `superadmin` | `superadmin123` | `ROLE_SUPER_ADMIN` |
| **Administrator** | `admin` | `admin123` | `ROLE_ADMIN` |
| **Field Technician** | `technician` | `tech123` | `ROLE_TECHNICIAN` |
| **Customer / Client** | `client` | `client123` | `ROLE_CLIENT` |

---

## 3. How to Run the Backend (Spring Boot 3 + Java 17)

### Prerequisites:
- **Java 17 JDK** installed (`java -version`).
- Terminal opened in the project root: `e:\Projects\Done Projects\Lumina Software Project\backend`.

### Quick 1-Click Launchers (Root Directory):
- **`setup_database.bat`**: Automatically initializes PostgreSQL `lumina_db` and seeds tables.
- **`start_backend.bat`**: Interactively runs Spring Boot with PostgreSQL (Option 1) or H2 (Option 2).
- **`start_frontend.bat`**: Starts the React Vite development server at `http://localhost:5173`.

### Option A: Running with PostgreSQL (Production / Viva Demo)
1. Ensure PostgreSQL is running on port `5432` (Start Menu -> Services -> `postgresql-x64-17` -> Start).
2. Run `setup_database.bat` or execute the script in pgAdmin / psql:
   ```bash
   psql -U postgres -f backend/database/schema_and_data.sql
   ```
3. Run the backend:
   ```bash
   start_backend.bat
   # or: cd backend && .\mvnw.cmd spring-boot:run
   ```
   *On first run, `DataInitializer.java` automatically creates all tables and seeds the demo users, products, and tickets.*

### Option B: Running with In-Memory H2 Database (Zero-Setup Mode)
If PostgreSQL is not installed or not running on the machine, run with the `dev` profile:
```bash
cd backend
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
```
- No PostgreSQL required.
- H2 Web Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:lumina_db`, User: `sa`, Password: *blank*).

### Option C: Running from VS Code
1. Open the project in VS Code.
2. Navigate to `backend/src/main/java/com/lumina/backend/LuminaBackendApplication.java`.
3. Click the **Run** or **Debug** button above `public static void main(String[] args)`.

---

## 4. Code Review Defense: On-The-Spot Modification Cheat Sheet

During the Level 2 evaluation, examiners frequently request instant changes to test code understanding:

| Examiner Question / Challenge | Target File to Open | Modification / Explanation |
|:---|:---|:---|
| **"Where do you dispatch tickets to technicians?"** | `src/components/admin/tickets/AssignTechnicianDrawer.tsx` | Slide-over drawer with AI technician auto-suggest and manual assignment. |
| **"How does the technician close a job and file findings?"** | `src/components/technician/OngoingJobActionDrawer.tsx` | Technicians record work performed, parts used, and submit reports. |
| **"Where is the customer multi-step service request wizard?"** | `src/pages/client/ClientServiceRequestsPage.tsx` | 4-step wizard: Product Select, Issue Details, Supporting Info, Review. |
| **"Where does an administrator approve or reject product orders?"** | `src/components/admin/requests/ReviewRequestDrawer.tsx` | Actions dispatch approval/rejection with reviewer notes. |
| **"How do you adjust inventory stock levels?"** | `src/components/admin/inventory/StockAdjustModal.tsx` | Handles `+ Stock In` and `- Stock Out` with validation. |
| **"Prove that data is not hardcoded in the frontend:"** | `src/store/appDataStore.ts` & `src/store/slices/*` | All data flows from Zustand store with local storage persistence and mock services. |
| **"Prove all files adhere to the strict 100-line modularity rule:"** | Terminal command | Run: `node -e "const fs = require('fs'), p = require('path'); function walk(d){let r=[]; for(const f of fs.readdirSync(d)){const fp=p.join(d,f); if(fs.statSync(fp).isDirectory()) r.push(...walk(fp)); else if(fp.endsWith('.tsx')||fp.endsWith('.ts')){const l=fs.readFileSync(fp,'utf8').split('\n').length; if(l>100) r.push({fp,l});}} return r;} console.log('Exceeding files:', walk('frontend/src').length);"` -> Returns **0**. |
| **"Change the primary brand color or button style:"** | `src/components/common/*` | Change Tailwind classes in `StatCard.tsx` or `StatusBadge.tsx`. |

---

## 5. Verification Commands

Run these commands in the terminal to demonstrate code quality:

```bash
# 1. Start the React Frontend Application
npm --prefix frontend run dev
# URL: http://localhost:5173

# 2. Check Oxlint (Zero warnings, Zero errors)
npm --prefix frontend run lint

# 3. Production Build Validation (TypeScript + Vite)
npm --prefix frontend run build
```

---

## 6. Deployment Guide (Docker Compose & Cloud)

1. **Docker Compose (Full Stack: PostgreSQL + Spring Boot + Nginx Frontend):**
   ```bash
   cp .env.example .env
   docker compose up --build -d
   ```
   - Frontend: `http://localhost`
   - Backend API: `http://localhost:8080/api`
   - PostgreSQL: `localhost:5432` (`lumina_db`)

2. **Cloud Deployment (Render / Railway + Vercel / Netlify):**
   - **Backend (`backend/Dockerfile`)**: Deploy container with `PORT`, `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS`.
   - **Frontend (`frontend/`)**: Build with `npm run build` and set `VITE_API_BASE_URL` to the deployed backend `/api` URL.
