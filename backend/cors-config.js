app.use(cors({
  origin: ['https://your-frontend-url.render.com', 'http://localhost:3000'],
  credentials: true
}));