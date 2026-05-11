/**
 * Hook customizado para gerenciamento de tarefas
 * Gerencia estado, requisições à API e operações CRUD
 */

import { useState, useEffect } from 'react';
import { API_URL, MESSAGES } from '../utils/constants';
import type { Task, TaskFormData, UseTasksReturn } from '../types';

export function useTasks(): UseTasksReturn {
  // Estados do hook
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Busca todas as tarefas da API
  async function fetchTasks(): Promise<void> { 
    setLoading(true); // Inicia loading
    setError(null); // Limpa erros anteriores
    try {
      const response = await fetch(API_URL); // GET request
      if (!response.ok) throw new Error('Erro ao carregar tarefas');
      const data: Task[] = await response.json(); // Parse JSON
      setTasks(data); // Atualiza estado com tarefas
    } catch (err) {
      setError(MESSAGES.ERROR_LOAD); // Define mensagem de erro
      console.error('Erro:', err); // Log para debug
    } finally {
      setLoading(false); // Finaliza loading
    }
  } 

  async function createTasks(taskData:TaskFormData): Promise<boolean> {
   
    if(!taskData.title.trim()){
      setError(MESSAGES.EMPTY_TITLE);
      return false;  
    }

    setSubmitting(true);
    setError(null)

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {"Content-Type": "application.json"},
        body: JSON.stringify({
          ...taskData,
          completed: false
        })
      }) 

      if(!response.ok){
        const errorData = await response.json();
        setError(errorData.error || MESSAGES.ERROR_CREATE)
      }

      await fetchTasks()
      return true
    } catch (err) {
      setError(MESSAGES.ERROR_CONNECTION)
      console.log("Erro: ", err)
    }
    finally{
      setSubmitting(false)
    }
  }

  async function updateTask(id: number, taskData: TaskFormData): Promise<boolean> {
    if(!taskData.title.trim()){
      
      setError(MESSAGES.EMPTY_TITLE);
      return false;  
    }

    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {"Content-Type": "application.json"},
        body: JSON.stringify(taskData)
      })

      if(!response.ok){
        const errorData = await response.json();
        setError(errorData.error || MESSAGES.ERROR_CREATE)
      }

      await fetchTasks();
      return true
    } catch (error) {
      setError(MESSAGES.ERROR_CONNECTION)
      console.log(error)
      return false
    } finally {
      setSubmitting(false)
    }
  }

  async function toggleTask(id:number): Promise<void> {
    try {
      const response = await fetch(`${API_URL}/${id}/toogle`, {
        method: "PATCH",
      })
      await fetchTasks()
    } catch (error) {
      setError(MESSAGES.ERROR_UPDATE)
      console.log(error)
    }
  }

  async function deleteTask(id:number) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      })
    } catch (error) {
      setError(MESSAGES.ERROR_DELETE)
      console.log(error)
    }
  }

  useEffect(() => {
    fetchTasks();
  }, [])

  return {
    tasks,
    loading,
    submitting,
    error,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    fetchTasks
  }
}