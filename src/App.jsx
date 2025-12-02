import { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { Plus, Search, GripVertical, Circle, CheckCircle2, Trash2, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'

export default function App() {
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('todos')
    if (saved) {
      setTodos(JSON.parse(saved).map(t => ({ ...t, createdAt: new Date(t.createdAt) })))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  const addTodo = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    setTodos([...todos, { id: uuidv4(), text: input.trim(), completed: false, createdAt: new Date() }])
    setInput('')
  }

  const toggleComplete = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  const deleteTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id))
  }

  const onDragEnd = (result) => {
    if (!result.destination) return
    const items = Array.from(todos)
    const [moved] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, moved)
    setTodos(items)
  }

  const filtered = todos.filter(t => t.text.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <h1 className="text-6xl font-bold text-gray-800 text-center mb-10">Tasks</h1>

        <div className="glass rounded-3xl p-8 shadow-2xl">
          <form onSubmit={addTodo} className="flex gap-4 mb-8">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="What needs to be done?"
              className="flex-1 px-6 py-4 rounded-2xl border border-gray-300 focus:outline-none focus:border-gray-500 text-lg"
            />
            <button className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-medium hover:bg-black transition">
              <Plus size={28} />
            </button>
          </form>

          <div className="relative mb-8">
            <Search className="absolute left-5 top-5 text-gray-500" size={22} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-300 focus:outline-none focus:border-gray-500"
            />
          </div>

          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="todos">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                  {filtered.map((todo, index) => (
                    <Draggable key={todo.id} draggableId={todo.id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="card flex items-center gap-5 group"
                        >
                          <div {...provided.dragHandleProps} className="cursor-grab text-gray-400">
                            <GripVertical size={24} />
                          </div>
                          <button onClick={() => toggleComplete(todo.id)}>
                            {todo.completed ? <CheckCircle2 size={32} className="text-gray-700" /> : <Circle size={32} className="text-gray-400" />}
                          </button>
                          <div className="flex-1">
                            <p className={`text-xl ${todo.completed ? 'line-through text-gray-500' : 'text-gray-800 font-medium'}`}>
                              {todo.text}
                            </p>
                            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                              <Calendar size={14} /> {format(todo.createdAt, 'dd MMM yyyy • HH:mm')}
                            </p>
                          </div>
                          <button onClick={() => deleteTodo(todo.id)} className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition">
                            <Trash2 size={22} />
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

          {filtered.length === 0 && (
            <p className="text-center text-gray-500 py-12 text-lg">
              {search ? 'No tasks found' : 'No tasks yet. Start adding!'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}