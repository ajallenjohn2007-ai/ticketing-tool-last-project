import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || true }));
app.use(express.json());

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true }
}, { timestamps: true });
const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
const User = mongoose.model('User', userSchema);
const Ticket = mongoose.model('Ticket', ticketSchema);

function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Please log in.' });
  try { req.userId = jwt.verify(token, process.env.JWT_SECRET).id; next(); }
  catch { return res.status(401).json({ message: 'Session expired. Please log in again.' }); }
}
app.get('/api/health', (_, res) => res.json({ status: 'ok', service: 'Ticketing Tool API' }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: 'Name, email and a password of at least 6 characters are required.' });
    if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered.' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) { res.status(500).json({ message: 'Could not register account.' }); }
});
app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
    return res.status(401).json({ message: 'Incorrect email or password.' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});
app.get('/api/tickets', auth, async (req, res) => {
  res.json(await Ticket.find({ owner: req.userId }).sort({ createdAt: -1 }));
});
app.post('/api/tickets', auth, async (req, res) => {
  const { title, description, priority } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Ticket title is required.' });
  res.status(201).json(await Ticket.create({ title, description, priority, owner: req.userId }));
});
app.patch('/api/tickets/:id', auth, async (req, res) => {
  const allowed = {};
  for (const key of ['title', 'description', 'status', 'priority'])
    if (req.body[key] !== undefined) allowed[key] = req.body[key];
  const ticket = await Ticket.findOneAndUpdate({ _id: req.params.id, owner: req.userId }, allowed, { new: true, runValidators: true });
  if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });
  res.json(ticket);
});
app.delete('/api/tickets/:id', auth, async (req, res) => {
  const ticket = await Ticket.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });
  res.json({ message: 'Ticket deleted.' });
});

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log(`API running on ${port}`)))
  .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
