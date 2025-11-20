import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const projectsWithRelations = await Promise.all(
        (data || []).map(async (project) => {
          const [dataRes, expensesRes, outputsRes] = await Promise.all([
            supabase.from('project_data').select('*').eq('project_id', project.id),
            supabase.from('project_expenses').select('*').eq('project_id', project.id),
            supabase.from('project_outputs').select('*').eq('project_id', project.id)
          ]);

          return {
            ...project,
            data: dataRes.data || [],
            finance: {
              budget: project.budget,
              expenses: expensesRes.data || []
            },
            outputs: outputsRes.data || []
          };
        })
      );

      setProjects(projectsWithRelations);
    } catch (err) {
      setError(err.message);
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  }

  async function createProject(projectData) {
    try {
      const id = Date.now();
      const { error } = await supabase.from('projects').insert({
        id,
        name: projectData.name,
        client: projectData.client,
        type: projectData.type,
        status: projectData.status,
        start_date: projectData.startDate,
        deadline: projectData.deadline,
        budget: projectData.budget,
        thumbnail: "linear-gradient(135deg, #333 0%, #000 100%)",
        team: []
      });

      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error creating project:', err);
      throw err;
    }
  }

  async function updateProject(projectId, updates) {
    try {
      const { error } = await supabase
        .from('projects')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', projectId);

      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error updating project:', err);
      throw err;
    }
  }

  async function deleteProject(projectId) {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error deleting project:', err);
      throw err;
    }
  }

  async function addProjectData(projectId, dataItem) {
    try {
      const { error } = await supabase.from('project_data').insert({
        id: Date.now(),
        project_id: projectId,
        name: dataItem.name,
        link: dataItem.link
      });

      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error adding project data:', err);
      throw err;
    }
  }

  async function deleteProjectData(dataId) {
    try {
      const { error } = await supabase.from('project_data').delete().eq('id', dataId);
      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error deleting project data:', err);
      throw err;
    }
  }

  async function addExpense(projectId, expense) {
    try {
      const { error } = await supabase.from('project_expenses').insert({
        id: Date.now(),
        project_id: projectId,
        item: expense.item,
        cost: expense.cost
      });

      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error adding expense:', err);
      throw err;
    }
  }

  async function deleteExpense(expenseId) {
    try {
      const { error } = await supabase.from('project_expenses').delete().eq('id', expenseId);
      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error deleting expense:', err);
      throw err;
    }
  }

  async function addOutput(projectId, output) {
    try {
      const { error } = await supabase.from('project_outputs').insert({
        id: Date.now(),
        project_id: projectId,
        version: output.version,
        date: output.date,
        status: output.status,
        link: output.link
      });

      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error adding output:', err);
      throw err;
    }
  }

  async function updateOutput(outputId, updates) {
    try {
      const { error} = await supabase.from('project_outputs').update(updates).eq('id', outputId);
      if (error) throw error;
      await loadProjects();
    } catch (err) {
      console.error('Error updating output:', err);
      throw err;
    }
  }

  return {
    projects,
    loading,
    error,
    createProject,
    updateProject,
    deleteProject,
    addProjectData,
    deleteProjectData,
    addExpense,
    deleteExpense,
    addOutput,
    updateOutput,
    refresh: loadProjects
  };
}

export function useAssets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssets();
  }, []);

  async function loadAssets() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAssets(data || []);
    } catch (err) {
      console.error('Error loading assets:', err);
    } finally {
      setLoading(false);
    }
  }

  async function createAsset(assetData) {
    try {
      const { error } = await supabase.from('assets').insert({
        id: Date.now(),
        title: assetData.title,
        category: assetData.category,
        link: assetData.link,
        tags: assetData.tags
      });

      if (error) throw error;
      await loadAssets();
    } catch (err) {
      console.error('Error creating asset:', err);
      throw err;
    }
  }

  async function deleteAsset(assetId) {
    try {
      const { error } = await supabase.from('assets').delete().eq('id', assetId);
      if (error) throw error;
      await loadAssets();
    } catch (err) {
      console.error('Error deleting asset:', err);
      throw err;
    }
  }

  return {
    assets,
    loading,
    createAsset,
    deleteAsset,
    refresh: loadAssets
  };
}
