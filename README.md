
 💊 MediFind – Medicine Availability Finder

MediFind is a web-based Medicine Availability Finder that helps users search for medicines and discover pharmacies where those medicines are available.

The application allows users to view pharmacy details, medicine prices, and available stock. It also provides an admin dashboard to manage medicines, pharmacies, and inventory.

 🚀 Features

 👤 User Features
- Search medicines by name.
- View medicine details and brand information.
- Check medicine availability at pharmacies.
- View pharmacy names and addresses.
- Check medicine prices.
- View available stock quantities.

 🔐 Admin Features
- Secure admin login.
- Add new medicines.
- Add pharmacy details.
- Manage medicine inventory.
- Update medicine prices and stock quantities.
- Manage pharmacy information.

 🛠️ Technologies Used

Frontend
- HTML5
- CSS3
- JavaScript

 Backend
- Python
- Flask
- Flask-CORS

 Database
- Supabase
- PostgreSQL

Tools
- Visual Studio Code
- Git
- GitHub
- Postman (API testing)

 📁 Project Structure

```text
Medicine-Availability-Finder/
│
├── backend/
│   └── app.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── admin-login.html
│   ├── admin-login.js
│   ├── admin.html
│   └── admin.js
│
├── .gitignore
└── README.md
```

 ⚙️ Installation and Setup

 1. Clone the Repository

```bash
git clone https://github.com/yogendra-14/Medicine-Availability-Finder.git
```

 2. Open the Project

```bash
cd Medicine-Availability-Finder
```

3. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

 4. Install Dependencies

Create a `requirements.txt` file inside the backend folder with:

```text
Flask
Flask-CORS
python-dotenv
supabase
```

Install the packages:

```bash
pip install -r backend/requirements.txt
```

 5. Configure Environment Variables

Create a `.env` file inside the backend folder.

Add your Supabase configuration:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_or_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
ADMIN_EMAIL=your_admin_email
```

Replace the placeholder values with your actual credentials.

**Important:** Never upload your `.env` file or Supabase service-role key to GitHub.

 6. Run the Flask Backend

Open the terminal:

```bash
cd backend
```

Run:

```bash
python app.py
```

The backend will run at:

```text
http://127.0.0.1:5000
```

 7. Open the Frontend

Open:

```text
frontend/index.html
```

using your browser or the VS Code Live Server extension.

 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend status |
| GET | `/api/health` | Database connection check |
| POST | `/api/admin/login` | Admin login |
| GET | `/api/medicines` | Search medicines |
| GET | `/api/availability/<id>` | Check pharmacy availability |
| GET | `/api/admin/medicines` | View medicines |
| POST | `/api/admin/medicines` | Add medicine |
| GET | `/api/admin/pharmacies` | View pharmacies |
| POST | `/api/admin/pharmacies` | Add pharmacy |
| POST | `/api/admin/inventory` | Add or update inventory |

 🗄️ Database Tables

The project uses Supabase PostgreSQL with the following tables:

- **medicines** – Stores medicine information.
- **pharmacies** – Stores pharmacy details.
- **inventory** – Stores medicine prices and stock quantities for pharmacies.

 🎯 Project Objective

The main objective of MediFind is to make medicine searching easier by connecting users with pharmacies that list the required medicines.

It helps users check medicine availability, compare prices, and find pharmacy information through a simple web interface.
 🔮 Future Enhancements

- Location-based pharmacy search.
- Google Maps integration.
- User registration and login.
- Medicine alternatives and generic medicine suggestions.
- Online medicine ordering.
- Notifications when medicines become available.
- Mobile-friendly application.

 👨‍💻 Developer

**Yogendra**

GitHub: [@yogendra-14](https://github.com/yogendra-14)

📌 GitHub Repository

[Medicine Availability Finder](https://github.com/yogendra-14/Medicine-Availability-Finder)

---

**MediFind – Your Health, Our Priority! 💊**
