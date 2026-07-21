import os
from functools import lru_cache
from typing import Annotated, TypedDict

from django.conf import settings
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_ollama import ChatOllama
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

SYSTEM_PROMPT_PATH = os.path.join(
    os.path.dirname(__file__), "prompt", "systeam.txt"
)


def _load_system_prompt() -> str | None:
    """Read the system prompt from systeam.txt.

    Returns None if the file is missing or empty so that callers can
    decide whether to include a SystemMessage at all.
    """
    try:
        with open(SYSTEM_PROMPT_PATH, "r", encoding="utf-8") as f:
            content = f.read().strip()
        return content if content else None
    except FileNotFoundError:
        return None


class ChatState(TypedDict):
    messages: Annotated[list, add_messages]


def _call_model(state: ChatState) -> dict:
    model = _get_llm()

    system_prompt = _load_system_prompt()
    if system_prompt:
        messages_to_send = [SystemMessage(content=system_prompt)] + list(state["messages"])
    else:
        messages_to_send = list(state["messages"])

    response = model.invoke(messages_to_send)
    return {"messages": [response]}


def _get_llm() -> ChatOllama:
    return ChatOllama(
        model=getattr(settings, "OLLAMA_MODEL", "llama3.1"),
        base_url=getattr(settings, "OLLAMA_BASE_URL", "http://localhost:11434"),
        temperature=0.7,
    )


@lru_cache(maxsize=1)
def get_graph():
    """Build (once) and return the compiled LangGraph app.

    MemorySaver keeps conversation state in-process. It's fine for local
    dev / a single-server deployment; swap it for a persistent checkpointer
    (e.g. langgraph's Postgres/SQLite savers) if you need state to survive
    process restarts or run across multiple workers.
    """
    graph = StateGraph(ChatState)
    graph.add_node("chatbot", _call_model)
    graph.add_edge(START, "chatbot")
    graph.add_edge("chatbot", END)

    checkpointer = MemorySaver()
    return graph.compile(checkpointer=checkpointer)


def generate_response(thread_id: str, user_message: str) -> str:
    """Send one user message through the graph and return the assistant reply.

    `thread_id` should be stable per conversation (e.g. ChatSession.id) so
    LangGraph can load prior turns from the checkpointer automatically —
    we only need to pass in the new message, not the whole history.
    """
    app = get_graph()
    config = {"configurable": {"thread_id": str(thread_id)}}

    result = app.invoke(
        {"messages": [HumanMessage(content=user_message)]},
        config=config,
    )
    return result["messages"][-1].content
