from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Task(db.Model):
    """Model zadania"""
    __tablename__ = 'tasks'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    category = db.Column(db.String(50))
    priority = db.Column(db.String(20), default='medium')
    completed = db.Column(db.Boolean, default=False)
    time_spent = db.Column(db.Integer, default=0)
    assumptions = db.Column(db.Text)
    start_date = db.Column(db.DateTime)
    due_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'priority': self.priority,
            'completed': self.completed,
            'time_spent': self.time_spent,
            'assumptions': self.assumptions,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }

class Goal(db.Model):
    """Model celu"""
    __tablename__ = 'goals'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    type = db.Column(db.String(50))
    progress = db.Column(db.Integer, default=0)
    target = db.Column(db.Integer, default=100)
    deadline = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    milestones = db.relationship('Milestone', backref='goal', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self, include_milestones=False):
        result = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'type': self.type,
            'progress': self.progress,
            'target': self.target,
            'deadline': self.deadline.isoformat() if self.deadline else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }
        if include_milestones:
            result['milestones'] = [m.to_dict() for m in self.milestones]
        return result

class Milestone(db.Model):
    """Model kamienia milowego"""
    __tablename__ = 'milestones'
    
    id = db.Column(db.Integer, primary_key=True)
    goal_id = db.Column(db.Integer, db.ForeignKey('goals.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    notes = db.Column(db.Text)
    completed = db.Column(db.Boolean, default=False)
    order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    def to_dict(self):
        return {
            'id': self.id,
            'goal_id': self.goal_id,
            'title': self.title,
            'description': self.description,
            'notes': self.notes,
            'completed': self.completed,
            'order': self.order,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }

class Habit(db.Model):
    """Model nawyku"""
    __tablename__ = 'habits'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(50))
    frequency = db.Column(db.String(20))
    streak = db.Column(db.Integer, default=0)
    best_streak = db.Column(db.Integer, default=0)
    last_completed = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    habit_logs = db.relationship('HabitLog', backref='habit', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'category': self.category,
            'frequency': self.frequency,
            'streak': self.streak,
            'best_streak': self.best_streak,
            'last_completed': self.last_completed.isoformat() if self.last_completed else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class HabitLog(db.Model):
    """Log wykonanych nawyków"""
    __tablename__ = 'habit_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    habit_id = db.Column(db.Integer, db.ForeignKey('habits.id'), nullable=False)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    completed = db.Column(db.Boolean, default=True)
    notes = db.Column(db.Text)
    
    def to_dict(self):
        return {
            'id': self.id,
            'habit_id': self.habit_id,
            'date': self.date.isoformat() if self.date else None,
            'completed': self.completed,
            'notes': self.notes
        }

class JournalEntry(db.Model):
    """Model wpisu dziennika"""
    __tablename__ = 'journal_entries'
    
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    content = db.Column(db.Text, nullable=False)
    mood = db.Column(db.String(20))
    tags = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat() if self.date else None,
            'content': self.content,
            'mood': self.mood,
            'tags': self.tags.split(',') if self.tags else [],
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class MindMap(db.Model):
    """Model mapy myśli"""
    __tablename__ = 'mind_maps'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    tiles = db.relationship('MindTile', backref='mind_map', lazy=True, cascade='all, delete-orphan')
    connections = db.relationship('TileConnection', backref='mind_map', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self, include_tiles=False):
        result = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        if include_tiles:
            result['tiles'] = [t.to_dict() for t in self.tiles]
            result['connections'] = [c.to_dict() for c in self.connections]
        return result

class MindTile(db.Model):
    """Model kafelka mapy myśli"""
    __tablename__ = 'mind_tiles'
    
    id = db.Column(db.Integer, primary_key=True)
    mind_map_id = db.Column(db.Integer, db.ForeignKey('mind_maps.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text)
    color = db.Column(db.String(20), default='blue')
    x = db.Column(db.Integer, default=0)
    y = db.Column(db.Integer, default=0)
    size = db.Column(db.String(20), default='medium')
    tags = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'mind_map_id': self.mind_map_id,
            'title': self.title,
            'content': self.content,
            'color': self.color,
            'x': self.x,
            'y': self.y,
            'size': self.size,
            'tags': self.tags.split(',') if self.tags else [],
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class TileConnection(db.Model):
    """Model połączenia między kafelkami"""
    __tablename__ = 'tile_connections'
    
    id = db.Column(db.Integer, primary_key=True)
    mind_map_id = db.Column(db.Integer, db.ForeignKey('mind_maps.id'), nullable=False)
    from_tile_id = db.Column(db.Integer, db.ForeignKey('mind_tiles.id'), nullable=False)
    to_tile_id = db.Column(db.Integer, db.ForeignKey('mind_tiles.id'), nullable=False)
    label = db.Column(db.String(100))
    color = db.Column(db.String(20), default='gray')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'mind_map_id': self.mind_map_id,
            'from_tile_id': self.from_tile_id,
            'to_tile_id': self.to_tile_id,
            'label': self.label,
            'color': self.color,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
