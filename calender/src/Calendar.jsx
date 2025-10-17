import React, { useEffect, useState } from 'react'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getMonthData(year, month) {
  // month: 0-11
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const days = []
  const startWeekday = firstDay.getDay()
  const totalDays = lastDay.getDate()

  // fill previous month's empty slots
  for (let i = 0; i < startWeekday; i++) days.push(null)

  for (let d = 1; d <= totalDays; d++) days.push(new Date(year, month, d))

  // pad to complete last week
  while (days.length % 7 !== 0) days.push(null)

  return days
}

export default function Calendar() {
  const today = new Date()
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [selected, setSelected] = useState(null)
  const [events, setEvents] = useState({})
  const [newEventText, setNewEventText] = useState('')
  const [newEventColor, setNewEventColor] = useState('#5b8cff')

  const days = getMonthData(view.year, view.month)

  function go(months) {
    const d = new Date(view.year, view.month + months, 1)
    setView({ year: d.getFullYear(), month: d.getMonth() })
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem('calendar-events')
      if (raw) setEvents(JSON.parse(raw))
    } catch (e) {
      // ignore
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('calendar-events', JSON.stringify(events))
    } catch (e) {
      // ignore
    }
  }, [events])

  function dateKey(d) {
    if (!d) return null
    return d.toISOString().slice(0, 10)
  }

  function handleDayClick(d) {
    if (!d) return
    setSelected(d)
  }

  function addEvent() {
    if (!selected || !newEventText.trim()) return
    const key = dateKey(selected)
    const list = events[key] ? [...events[key]] : []
    list.push({ id: Date.now(), text: newEventText.trim(), color: newEventColor })
    setEvents({ ...events, [key]: list })
    setNewEventText('')
  }

  function removeEvent(key, id) {
    const list = (events[key] || []).filter((e) => e.id !== id)
    const next = { ...events }
    if (list.length) next[key] = list
    else delete next[key]
    setEvents(next)
  }

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button onClick={() => go(-1)} aria-label="Previous month">‹</button>
        <div className="calendar-title">
          {new Date(view.year, view.month).toLocaleString(undefined, { month: 'long', year: 'numeric' })}
        </div>
        <button onClick={() => go(1)} aria-label="Next month">›</button>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="calendar-weekday">
            {wd}
          </div>
        ))}

        {days.map((d, i) => {
          const isToday = d && d.toDateString() === today.toDateString()
          const isSelected = selected && d && dateKey(selected) === dateKey(d)
          const dayKey = d ? dateKey(d) : null
          const dayEvents = dayKey ? (events[dayKey] || []) : []
          const hasEvents = dayEvents.length > 0
          return (
            <div
              key={i}
              role={d ? 'button' : undefined}
              tabIndex={d ? 0 : -1}
              onClick={() => handleDayClick(d)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleDayClick(d)}
              className={`calendar-day ${d ? '' : 'empty'} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>{d ? d.getDate() : ''}</div>
                {hasEvents ? (
                  <div style={{ display: 'flex', gap: 6 }} aria-hidden>
                    {dayEvents.slice(0, 3).map((ev) => (
                      <div key={ev.id} className="dot" style={{ background: ev.color || '#5b8cff' }} />
                    ))}
                    {dayEvents.length > 3 ? <div className="more">+{dayEvents.length - 3}</div> : null}
                  </div>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      <div className="events-panel">
        <h3>Events</h3>
        {selected ? (
          <>
            <div className="events-selected-date">{selected.toDateString()}</div>
            <div className="events-list">
              {(events[dateKey(selected)] || []).map((ev) => (
                <div key={ev.id} className="event-item">
                  <div>{ev.text}</div>
                  <button onClick={() => removeEvent(dateKey(selected), ev.id)} aria-label="Delete event">✕</button>
                </div>
              ))}
              {(!(events[dateKey(selected)] || []).length) && <div className="no-events">No events for this date.</div>}
            </div>
            <div className="add-event">
              <input value={newEventText} onChange={(e) => setNewEventText(e.target.value)} placeholder="Add event..." />
              <input type="color" value={newEventColor} onChange={(e) => setNewEventColor(e.target.value)} title="Event color" />
              <button onClick={addEvent}>Add</button>
            </div>
          </>
        ) : (
          <div className="no-selection">Select a date to see events</div>
        )}
      </div>
    </div>
  )
}
