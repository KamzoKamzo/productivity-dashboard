from flask import Flask, jsonify, request
from flask_cors import CORS
from models import db, Task, Goal, Habit, Milestone, JournalEntry, HabitLog, MindTile, MindMap, TileConnection
from datetime import datetime, timedelta
import os

app = Flask(__name__)
CORS(app)

basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'productivity.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()

# ===== METRYKI =====

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    """Zwraca aktualne metryki produktywności"""
    tasks_total = Task.query.count()
    tasks_completed = Task.query.filter_by(completed=True).count()
    goals_total = Goal.query.count()
    goals_achieved = Goal.query.filter(Goal.progress >= Goal.target).count()
    
    goals = Goal.query.all()
    avg_progress = sum(g.progress for g in goals) / len(goals) if goals else 0
    
    total_time = sum(t.time_spent for t in Task.query.all())
    
    return jsonify({
        'tasks_total': tasks_total,
        'tasks_completed': tasks_completed,
        'tasks_completion_rate': round((tasks_completed / tasks_total * 100) if tasks_total > 0 else 0, 1),
        'goals_total': goals_total,
        'goals_achieved': goals_achieved,
        'average_progress': round(avg_progress, 1),
        'total_time_spent': total_time
    })

# ===== ZADANIA =====

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Zwraca listę zadań"""
    tasks = Task.query.order_by(Task.created_at.desc()).all()
    return jsonify([task.to_dict() for task in tasks])

@app.route('/api/tasks/<int:task_id>', methods=['GET'])
def get_task_detail(task_id):
    """Zwraca szczegóły pojedynczego zadania"""
    task = Task.query.get_or_404(task_id)
    return jsonify(task.to_dict())

@app.route('/api/tasks', methods=['POST'])
def create_task():
    """Tworzy nowe zadanie"""
    data = request.get_json()
    
    task = Task(
        title=data.get('title'),
        description=data.get('description', ''),
        category=data.get('category', 'general'),
        priority=data.get('priority', 'medium'),
        assumptions=data.get('assumptions', ''),
        start_date=datetime.fromisoformat(data['start_date']) if data.get('start_date') else None,
        due_date=datetime.fromisoformat(data['due_date']) if data.get('due_date') else None
    )
    
    db.session.add(task)
    db.session.commit()
    
    return jsonify(task.to_dict()), 201

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """Aktualizuje zadanie"""
    task = Task.query.get_or_404(task_id)
    data = request.get_json()
    
    if 'title' in data:
        task.title = data['title']
    if 'description' in data:
        task.description = data['description']
    if 'category' in data:
        task.category = data['category']
    if 'priority' in data:
        task.priority = data['priority']
    if 'assumptions' in data:
        task.assumptions = data['assumptions']
    if 'completed' in data:
        task.completed = data['completed']
        if data['completed']:
            task.completed_at = datetime.utcnow()
    if 'time_spent' in data:
        task.time_spent = data['time_spent']
    if 'start_date' in data:
        task.start_date = datetime.fromisoformat(data['start_date']) if data['start_date'] else None
    if 'due_date' in data:
        task.due_date = datetime.fromisoformat(data['due_date']) if data['due_date'] else None
    
    db.session.commit()
    return jsonify(task.to_dict())

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Usuwa zadanie"""
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted'}), 200

# ===== CELE =====

@app.route('/api/goals', methods=['GET'])
def get_goals():
    """Zwraca listę celów"""
    goals = Goal.query.order_by(Goal.created_at.desc()).all()
    return jsonify([goal.to_dict() for goal in goals])

@app.route('/api/goals/<int:goal_id>', methods=['GET'])
def get_goal_detail(goal_id):
    """Zwraca szczegóły pojedynczego celu z kamieniami milowymi"""
    goal = Goal.query.get_or_404(goal_id)
    return jsonify(goal.to_dict(include_milestones=True))

@app.route('/api/goals', methods=['POST'])
def create_goal():
    """Tworzy nowy cel"""
    data = request.get_json()
    
    goal = Goal(
        title=data.get('title'),
        description=data.get('description', ''),
        type=data.get('type', 'short-term'),
        target=data.get('target', 100)
    )
    
    db.session.add(goal)
    db.session.commit()
    
    return jsonify(goal.to_dict()), 201

@app.route('/api/goals/<int:goal_id>', methods=['PUT'])
def update_goal(goal_id):
    """Aktualizuje cel"""
    goal = Goal.query.get_or_404(goal_id)
    data = request.get_json()
    
    if 'progress' in data:
        goal.progress = data['progress']
        if goal.progress >= goal.target and not goal.completed_at:
            goal.completed_at = datetime.utcnow()
    if 'title' in data:
        goal.title = data['title']
    if 'description' in data:
        goal.description = data['description']
    
    db.session.commit()
    return jsonify(goal.to_dict())

@app.route('/api/goals/<int:goal_id>', methods=['DELETE'])
def delete_goal(goal_id):
    """Usuwa cel"""
    goal = Goal.query.get_or_404(goal_id)
    db.session.delete(goal)
    db.session.commit()
    return jsonify({'message': 'Goal deleted'}), 200

# ===== KAMIENIE MILOWE =====

@app.route('/api/goals/<int:goal_id>/milestones', methods=['GET'])
def get_milestones(goal_id):
    """Zwraca kamienie milowe dla danego celu"""
    milestones = Milestone.query.filter_by(goal_id=goal_id).order_by(Milestone.order).all()
    return jsonify([m.to_dict() for m in milestones])

@app.route('/api/goals/<int:goal_id>/milestones', methods=['POST'])
def create_milestone(goal_id):
    """Dodaje kamień milowy do celu"""
    goal = Goal.query.get_or_404(goal_id)
    data = request.get_json()
    
    milestone = Milestone(
        goal_id=goal_id,
        title=data.get('title'),
        description=data.get('description', ''),
        notes=data.get('notes', ''),
        order=data.get('order', 0)
    )
    
    db.session.add(milestone)
    db.session.commit()
    
    return jsonify(milestone.to_dict()), 201

@app.route('/api/milestones/<int:milestone_id>', methods=['PUT'])
def update_milestone(milestone_id):
    """Aktualizuje kamień milowy"""
    milestone = Milestone.query.get_or_404(milestone_id)
    data = request.get_json()
    
    if 'title' in data:
        milestone.title = data['title']
    if 'description' in data:
        milestone.description = data['description']
    if 'notes' in data:
        milestone.notes = data['notes']
    if 'completed' in data:
        milestone.completed = data['completed']
        if data['completed']:
            milestone.completed_at = datetime.utcnow()
    if 'order' in data:
        milestone.order = data['order']
    
    db.session.commit()
    
    goal = Goal.query.get(milestone.goal_id)
    total_milestones = len(goal.milestones)
    completed_milestones = sum(1 for m in goal.milestones if m.completed)
    if total_milestones > 0:
        goal.progress = int((completed_milestones / total_milestones) * 100)
        db.session.commit()
    
    return jsonify(milestone.to_dict())

@app.route('/api/milestones/<int:milestone_id>', methods=['DELETE'])
def delete_milestone(milestone_id):
    """Usuwa kamień milowy"""
    milestone = Milestone.query.get_or_404(milestone_id)
    db.session.delete(milestone)
    db.session.commit()
    return jsonify({'message': 'Milestone deleted'}), 200

# ===== DZIENNIK =====

@app.route('/api/journal', methods=['GET'])
def get_journal_entries():
    """Zwraca wpisy dziennika"""
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    query = JournalEntry.query
    
    if start_date:
        query = query.filter(JournalEntry.date >= datetime.fromisoformat(start_date))
    if end_date:
        query = query.filter(JournalEntry.date <= datetime.fromisoformat(end_date))
    
    entries = query.order_by(JournalEntry.date.desc()).all()
    return jsonify([entry.to_dict() for entry in entries])

@app.route('/api/journal', methods=['POST'])
def create_journal_entry():
    """Dodaje nowy wpis dziennika"""
    data = request.get_json()
    
    entry = JournalEntry(
        date=datetime.fromisoformat(data['date']) if data.get('date') else datetime.utcnow(),
        content=data.get('content'),
        mood=data.get('mood', 'neutral'),
        tags=','.join(data.get('tags', []))
    )
    
    db.session.add(entry)
    db.session.commit()
    
    return jsonify(entry.to_dict()), 201

@app.route('/api/journal/<int:entry_id>', methods=['PUT'])
def update_journal_entry(entry_id):
    """Aktualizuje wpis dziennika"""
    entry = JournalEntry.query.get_or_404(entry_id)
    data = request.get_json()
    
    if 'content' in data:
        entry.content = data['content']
    if 'mood' in data:
        entry.mood = data['mood']
    if 'tags' in data:
        entry.tags = ','.join(data['tags'])
    if 'date' in data:
        entry.date = datetime.fromisoformat(data['date'])
    
    db.session.commit()
    return jsonify(entry.to_dict())

@app.route('/api/journal/<int:entry_id>', methods=['DELETE'])
def delete_journal_entry(entry_id):
    """Usuwa wpis dziennika"""
    entry = JournalEntry.query.get_or_404(entry_id)
    db.session.delete(entry)
    db.session.commit()
    return jsonify({'message': 'Journal entry deleted'}), 200

# ===== ANALITYKA =====

@app.route('/api/analytics/week', methods=['GET'])
def get_week_analytics():
    """Analityka tygodnia"""
    today = datetime.utcnow()
    week_ago = today - timedelta(days=7)
    
    tasks_completed_week = Task.query.filter(
        Task.completed_at >= week_ago,
        Task.completed_at <= today
    ).count()
    
    goals = Goal.query.all()
    avg_progress = sum(g.progress for g in goals) / len(goals) if goals else 0
    
    journal_entries = JournalEntry.query.filter(
        JournalEntry.date >= week_ago,
        JournalEntry.date <= today
    ).all()
    
    mood_counts = {'good': 0, 'neutral': 0, 'bad': 0}
    for entry in journal_entries:
        if entry.mood:
            mood_counts[entry.mood] += 1
    
    habits = Habit.query.all()
    habit_data = []
    for habit in habits:
        logs = HabitLog.query.filter(
            HabitLog.habit_id == habit.id,
            HabitLog.date >= week_ago,
            HabitLog.date <= today,
            HabitLog.completed == True
        ).count()
        habit_data.append({
            'title': habit.title,
            'completed_days': logs
        })
    
    return jsonify({
        'period': 'week',
        'tasks_completed': tasks_completed_week,
        'average_goal_progress': round(avg_progress, 1),
        'mood_distribution': mood_counts,
        'habits': habit_data,
        'journal_entries': len(journal_entries)
    })

@app.route('/api/analytics/month', methods=['GET'])
def get_month_analytics():
    """Analityka miesiąca"""
    today = datetime.utcnow()
    month_ago = today - timedelta(days=30)
    
    tasks_completed_month = Task.query.filter(
        Task.completed_at >= month_ago,
        Task.completed_at <= today
    ).count()
    
    categories = {}
    tasks_month = Task.query.filter(
        Task.created_at >= month_ago,
        Task.created_at <= today
    ).all()
    
    for task in tasks_month:
        if task.category not in categories:
            categories[task.category] = {'total': 0, 'completed': 0}
        categories[task.category]['total'] += 1
        if task.completed:
            categories[task.category]['completed'] += 1
    
    goals = Goal.query.all()
    avg_progress = sum(g.progress for g in goals) / len(goals) if goals else 0
    
    journal_entries = JournalEntry.query.filter(
        JournalEntry.date >= month_ago,
        JournalEntry.date <= today
    ).all()
    
    mood_counts = {'good': 0, 'neutral': 0, 'bad': 0}
    for entry in journal_entries:
        if entry.mood:
            mood_counts[entry.mood] += 1
    
    return jsonify({
        'period': 'month',
        'tasks_completed': tasks_completed_month,
        'average_goal_progress': round(avg_progress, 1),
        'mood_distribution': mood_counts,
        'categories': categories,
        'journal_entries': len(journal_entries)
    })

@app.route('/api/analytics/daily', methods=['GET'])
def get_daily_stats():
    """Statystyki dzienne - ostatnie 30 dni"""
    today = datetime.utcnow()
    
    daily_stats = []
    for i in range(30):
        date = today - timedelta(days=i)
        date_start = date.replace(hour=0, minute=0, second=0)
        date_end = date.replace(hour=23, minute=59, second=59)
        
        tasks_completed = Task.query.filter(
            Task.completed_at >= date_start,
            Task.completed_at <= date_end
        ).count()
        
        journal_entry = JournalEntry.query.filter(
            JournalEntry.date >= date_start,
            JournalEntry.date <= date_end
        ).first()
        
        daily_stats.append({
            'date': date.isoformat()[:10],
            'tasks_completed': tasks_completed,
            'mood': journal_entry.mood if journal_entry else None
        })
    
    return jsonify(daily_stats[::-1])

# ===== NAWYKI =====

@app.route('/api/habits', methods=['GET'])
def get_habits():
    """Zwraca listę nawyków"""
    habits = Habit.query.order_by(Habit.created_at.desc()).all()
    return jsonify([habit.to_dict() for habit in habits])

@app.route('/api/habits', methods=['POST'])
def create_habit():
    """Tworzy nowy nawyk"""
    data = request.get_json()
    
    habit = Habit(
        title=data.get('title'),
        category=data.get('category', 'personal'),
        frequency=data.get('frequency', 'daily')
    )
    
    db.session.add(habit)
    db.session.commit()
    
    return jsonify(habit.to_dict()), 201

@app.route('/api/habits/<int:habit_id>/complete', methods=['POST'])
def complete_habit(habit_id):
    """Oznacz nawyk jako wykonany dziś"""
    habit = Habit.query.get_or_404(habit_id)
    today = datetime.utcnow().date()
    
    today_log = HabitLog.query.filter(
        HabitLog.habit_id == habit_id,
        HabitLog.date >= datetime.combine(today, datetime.min.time()),
        HabitLog.date <= datetime.combine(today, datetime.max.time())
    ).first()
    
    if today_log:
        return jsonify({'message': 'Nawyk już został wykonany dziś'}), 400
    
    log = HabitLog(habit_id=habit_id, completed=True)
    db.session.add(log)
    
    yesterday = today - timedelta(days=1)
    yesterday_log = HabitLog.query.filter(
        HabitLog.habit_id == habit_id,
        HabitLog.date >= datetime.combine(yesterday, datetime.min.time()),
        HabitLog.date <= datetime.combine(yesterday, datetime.max.time()),
        HabitLog.completed == True
    ).first()
    
    if yesterday_log:
        habit.streak += 1
    else:
        habit.streak = 1
    
    if habit.streak > habit.best_streak:
        habit.best_streak = habit.streak
    
    habit.last_completed = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify(habit.to_dict()), 200

@app.route('/api/habits/<int:habit_id>/history', methods=['GET'])
def get_habit_history(habit_id):
    """Historia nawyku - ostatnie 90 dni"""
    habit = Habit.query.get_or_404(habit_id)
    today = datetime.utcnow()
    days_ago = today - timedelta(days=90)
    
    logs = HabitLog.query.filter(
        HabitLog.habit_id == habit_id,
        HabitLog.date >= days_ago
    ).all()
    
    return jsonify([log.to_dict() for log in logs])

@app.route('/api/habits/<int:habit_id>', methods=['DELETE'])
def delete_habit(habit_id):
    """Usuwa nawyk"""
    habit = Habit.query.get_or_404(habit_id)
    db.session.delete(habit)
    db.session.commit()
    return jsonify({'message': 'Habit deleted'}), 200

# ===== MAPA MYŚLI - KAFELKI =====

@app.route('/api/mind-tiles', methods=['GET'])
def get_mind_tiles():
    """Zwraca wszystkie kafelki mapy myśli"""
    tiles = MindTile.query.order_by(MindTile.created_at.desc()).all()
    return jsonify([tile.to_dict() for tile in tiles])

@app.route('/api/mind-tiles', methods=['POST'])
def create_mind_tile():
    """Tworzy nowy kafelek"""
    data = request.get_json()
    
    tile = MindTile(
        title=data.get('title'),
        content=data.get('content', ''),
        color=data.get('color', 'blue'),
        x=data.get('x', 0),
        y=data.get('y', 0),
        size=data.get('size', 'medium'),
        tags=','.join(data.get('tags', []))
    )
    
    db.session.add(tile)
    db.session.commit()
    
    return jsonify(tile.to_dict()), 201

@app.route('/api/mind-tiles/<int:tile_id>', methods=['PUT'])
def update_mind_tile(tile_id):
    """Aktualizuje kafelek"""
    tile = MindTile.query.get_or_404(tile_id)
    data = request.get_json()
    
    if 'title' in data:
        tile.title = data['title']
    if 'content' in data:
        tile.content = data['content']
    if 'color' in data:
        tile.color = data['color']
    if 'x' in data:
        tile.x = data['x']
    if 'y' in data:
        tile.y = data['y']
    if 'size' in data:
        tile.size = data['size']
    if 'tags' in data:
        tile.tags = ','.join(data['tags'])
    
    tile.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(tile.to_dict())

@app.route('/api/mind-tiles/<int:tile_id>', methods=['DELETE'])
def delete_mind_tile(tile_id):
    """Usuwa kafelek"""
    tile = MindTile.query.get_or_404(tile_id)
    db.session.delete(tile)
    db.session.commit()
    return jsonify({'message': 'Tile deleted'}), 200

# ===== MAPY MYŚLI =====

@app.route('/api/mind-maps', methods=['GET'])
def get_mind_maps():
    """Zwraca listę map myśli"""
    maps = MindMap.query.order_by(MindMap.created_at.desc()).all()
    return jsonify([m.to_dict() for m in maps])

@app.route('/api/mind-maps', methods=['POST'])
def create_mind_map():
    """Tworzy nową mapę myśli"""
    data = request.get_json()
    
    mind_map = MindMap(
        title=data.get('title'),
        description=data.get('description', '')
    )
    
    db.session.add(mind_map)
    db.session.commit()
    
    return jsonify(mind_map.to_dict()), 201

@app.route('/api/mind-maps/<int:map_id>', methods=['GET'])
def get_mind_map(map_id):
    """Zwraca mapę myśli z kafelkami i połączeniami"""
    mind_map = MindMap.query.get_or_404(map_id)
    return jsonify(mind_map.to_dict(include_tiles=True))

@app.route('/api/mind-maps/<int:map_id>', methods=['PUT'])
def update_mind_map(map_id):
    """Aktualizuje mapę myśli"""
    mind_map = MindMap.query.get_or_404(map_id)
    data = request.get_json()
    
    if 'title' in data:
        mind_map.title = data['title']
    if 'description' in data:
        mind_map.description = data['description']
    
    mind_map.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(mind_map.to_dict())

@app.route('/api/mind-maps/<int:map_id>', methods=['DELETE'])
def delete_mind_map(map_id):
    """Usuwa mapę myśli"""
    mind_map = MindMap.query.get_or_404(map_id)
    db.session.delete(mind_map)
    db.session.commit()
    return jsonify({'message': 'Mind map deleted'}), 200

# ===== KAFELKI MAPY MYŚLI =====

@app.route('/api/mind-maps/<int:map_id>/tiles', methods=['GET'])
def get_mind_map_tiles(map_id):
    """Zwraca kafelki mapy"""
    tiles = MindTile.query.filter_by(mind_map_id=map_id).all()
    return jsonify([t.to_dict() for t in tiles])

@app.route('/api/mind-maps/<int:map_id>/tiles', methods=['POST'])
def create_mind_tile_in_map(map_id):
    """Tworzy kafelek w mapie"""
    mind_map = MindMap.query.get_or_404(map_id)
    data = request.get_json()
    
    tile = MindTile(
        mind_map_id=map_id,
        title=data.get('title'),
        content=data.get('content', ''),
        color=data.get('color', 'blue'),
        x=data.get('x', 0),
        y=data.get('y', 0),
        size=data.get('size', 'medium'),
        tags=','.join(data.get('tags', []))
    )
    
    db.session.add(tile)
    db.session.commit()
    
    return jsonify(tile.to_dict()), 201

@app.route('/api/mind-tiles/<int:tile_id>', methods=['PUT'])
def update_mind_tile_in_map(tile_id):
    """Aktualizuje kafelek"""
    tile = MindTile.query.get_or_404(tile_id)
    data = request.get_json()
    
    if 'title' in data:
        tile.title = data['title']
    if 'content' in data:
        tile.content = data['content']
    if 'color' in data:
        tile.color = data['color']
    if 'x' in data:
        tile.x = data['x']
    if 'y' in data:
        tile.y = data['y']
    if 'size' in data:
        tile.size = data['size']
    if 'tags' in data:
        tile.tags = ','.join(data['tags'])
    
    tile.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(tile.to_dict())

@app.route('/api/mind-tiles/<int:tile_id>', methods=['DELETE'])
def delete_mind_tile_in_map(tile_id):
    """Usuwa kafelek"""
    tile = MindTile.query.get_or_404(tile_id)
    
    # Usuń wszystkie połączenia tego kafelku
    TileConnection.query.filter(
        (TileConnection.from_tile_id == tile_id) | (TileConnection.to_tile_id == tile_id)
    ).delete()
    
    db.session.delete(tile)
    db.session.commit()
    return jsonify({'message': 'Tile deleted'}), 200

# ===== POŁĄCZENIA MIĘDZY KAFELKAMI =====

@app.route('/api/mind-maps/<int:map_id>/connections', methods=['GET'])
def get_connections(map_id):
    """Zwraca połączenia w mapie"""
    connections = TileConnection.query.filter_by(mind_map_id=map_id).all()
    return jsonify([c.to_dict() for c in connections])

@app.route('/api/mind-maps/<int:map_id>/connections', methods=['POST'])
def create_connection(map_id):
    """Tworzy połączenie między kafelkami"""
    mind_map = MindMap.query.get_or_404(map_id)
    data = request.get_json()
    
    connection = TileConnection(
        mind_map_id=map_id,
        from_tile_id=data.get('from_tile_id'),
        to_tile_id=data.get('to_tile_id'),
        label=data.get('label', ''),
        color=data.get('color', 'gray')
    )
    
    db.session.add(connection)
    db.session.commit()
    
    return jsonify(connection.to_dict()), 201

@app.route('/api/connections/<int:connection_id>', methods=['DELETE'])
def delete_connection(connection_id):
    """Usuwa połączenie"""
    connection = TileConnection.query.get_or_404(connection_id)
    db.session.delete(connection)
    db.session.commit()
    return jsonify({'message': 'Connection deleted'}), 200


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
