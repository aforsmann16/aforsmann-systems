"""A simple to-do list app built with Streamlit.

Tasks are saved in todos.json, next to this file, so they survive restarts.
"""

import json
import uuid
from pathlib import Path

import streamlit as st

# The "database": a JSON file in the same folder as this script.
DB_PATH = Path(__file__).parent / "todos.json"


def load_todos():
    """Read the list of tasks from the JSON file (empty list if none yet)."""
    if not DB_PATH.exists():
        return []
    try:
        return json.loads(DB_PATH.read_text())
    except json.JSONDecodeError:
        st.error("todos.json is not valid JSON. Fix or delete it to start fresh.")
        return []


def save_todos(todos):
    """Write the full list of tasks back to the JSON file."""
    DB_PATH.write_text(json.dumps(todos, indent=2))


st.title("To-Do List")

todos = load_todos()

# --- Add a task ---
# clear_on_submit empties the text box after you press "Add".
with st.form("add_task", clear_on_submit=True):
    new_task = st.text_input("New task")
    submitted = st.form_submit_button("Add")
    if submitted and new_task.strip():
        todos.append({"id": uuid.uuid4().hex, "text": new_task.strip(), "done": False})
        save_todos(todos)
        st.rerun()

# --- Show tasks ---
if not todos:
    st.info("No tasks yet. Add one above.")

for todo in todos:
    check_col, delete_col = st.columns([6, 1])
    with check_col:
        # Each widget needs a unique key; the task's id provides one.
        done = st.checkbox(todo["text"], value=todo["done"], key=f"done_{todo['id']}")
        if done != todo["done"]:
            todo["done"] = done
            save_todos(todos)
            st.rerun()
    with delete_col:
        if st.button("Delete", key=f"delete_{todo['id']}"):
            todos = [t for t in todos if t["id"] != todo["id"]]
            save_todos(todos)
            st.rerun()

# --- Summary ---
if todos:
    remaining = sum(not t["done"] for t in todos)
    st.caption(f"{remaining} of {len(todos)} tasks left")
