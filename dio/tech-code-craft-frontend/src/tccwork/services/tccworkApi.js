import { api } from '../../api';

export const tccworkApi = {
  /*
  |--------------------------------------------------------------------------
  | AUTH
  |--------------------------------------------------------------------------
  */

  login: async (payload) =>
    (
      await api.post(
        '/tccwork/login',
        payload
      )
    ).data,

  verifyCode: async (payload) =>
    (
      await api.post(
        '/tccwork/verify-code',
        payload
      )
    ).data,

  me: async () =>
    (
      await api.get(
        '/tccwork/me'
      )
    ).data,

  logout: async () =>
    (
      await api.post(
        '/tccwork/logout'
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | DASHBOARD
  |--------------------------------------------------------------------------
  */

  dashboard: async () =>
    (
      await api.get(
        '/tccwork/dashboard'
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | PROYECTOS
  |--------------------------------------------------------------------------
  */

  projects: async () =>
    (
      await api.get(
        '/tccwork/projects'
      )
    ).data,

  createProject: async (payload) =>
    (
      await api.post(
        '/tccwork/projects',
        payload
      )
    ).data,

  project: async (id) =>
    (
      await api.get(
        `/tccwork/projects/${id}`
      )
    ).data,


  projectFinalizationCheck: async (id) =>
    (
      await api.get(
        `/tccwork/projects/${id}/finalization-check`
      )
    ).data,


  finalizeProject: async (
    id,
    payload = {}
  ) =>
    (
      await api.patch(
        `/tccwork/projects/${id}/finalize`,
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | EQUIPO GLOBAL
  |--------------------------------------------------------------------------
  */

  team: async () =>
    (
      await api.get(
        '/tccwork/team'
      )
    ).data,

  teamMember: async (id) =>
    (
      await api.get(
        `/tccwork/team/${id}`
      )
    ).data,

  createTeamMember: async (payload) =>
    (
      await api.post(
        '/tccwork/team',
        payload
      )
    ).data,

  updateTeamMember: async (
    id,
    payload
  ) =>
    (
      await api.put(
        `/tccwork/team/${id}`,
        payload
      )
    ).data,

  toggleTeamMemberStatus: async (id) =>
    (
      await api.patch(
        `/tccwork/team/${id}/status`
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | INTEGRANTES DEL PROYECTO
  |--------------------------------------------------------------------------
  */

  addProjectMember: async (
    projectId,
    payload
  ) =>
    (
      await api.post(
        `/tccwork/projects/${projectId}/members`,
        payload
      )
    ).data,

  updateProjectMember: async (
    projectId,
    memberId,
    payload
  ) =>
    (
      await api.put(
        `/tccwork/projects/${projectId}/members/${memberId}`,
        payload
      )
    ).data,

  removeProjectMember: async (
    projectId,
    memberId
  ) =>
    (
      await api.delete(
        `/tccwork/projects/${projectId}/members/${memberId}`
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | ACTIVIDADES DE PROYECTOS
  |--------------------------------------------------------------------------
  */

  projectTasks: async (projectId) =>
    (
      await api.get(
        `/tccwork/projects/${projectId}/tasks`
      )
    ).data,

  createProjectTask: async (
    projectId,
    payload
  ) =>
    (
      await api.post(
        `/tccwork/projects/${projectId}/tasks`,
        payload
      )
    ).data,

  updateProjectTask: async (
    projectId,
    taskId,
    payload
  ) =>
    (
      await api.put(
        `/tccwork/projects/${projectId}/tasks/${taskId}`,
        payload
      )
    ).data,

  deleteProjectTask: async (
    projectId,
    taskId
  ) =>
    (
      await api.delete(
        `/tccwork/projects/${projectId}/tasks/${taskId}`
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | MIS ACTIVIDADES DE PROYECTOS
  |--------------------------------------------------------------------------
  */

  myTasks: async () =>
    (
      await api.get(
        '/tccwork/my-tasks'
      )
    ).data,

  updateMyTask: async (
    taskId,
    payload
  ) =>
    (
      await api.patch(
        `/tccwork/my-tasks/${taskId}`,
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | ACTIVIDADES DEL EQUIPO
  |--------------------------------------------------------------------------
  */

  teamTasks: async () =>
    (
      await api.get(
        '/tccwork/team-tasks'
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | MARKETING INTERNO DE TECH CODE CRAFT
  |--------------------------------------------------------------------------
  |
  | Este módulo NO utiliza Task de proyectos.
  |
  | Trabaja exclusivamente con MarketingTask.
  |
  */


  /*
  |--------------------------------------------------------------------------
  | CATÁLOGO DE SERVICIOS
  |--------------------------------------------------------------------------
  */

  marketingServices: async () =>
    (
      await api.get(
        '/tccwork/marketing/services'
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | PANEL GLOBAL DE MARKETING
  |--------------------------------------------------------------------------
  |
  | Admin / Subadmin
  |
  | Devuelve:
  |
  | - actividades internas
  | - saldo del fondo
  | - dinero comprometido
  | - dinero disponible
  |
  */

  marketingOverview: async (
    params = {}
  ) =>
    (
      await api.get(
        '/tccwork/marketing',
        {
          params,
        }
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | MOVIMIENTOS DEL FONDO GLOBAL
  |--------------------------------------------------------------------------
  */

  marketingMovements: async () =>
    (
      await api.get(
        '/tccwork/marketing/movements'
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | MIS ACTIVIDADES DE MARKETING
  |--------------------------------------------------------------------------
  |
  | El integrante únicamente consulta sus propias
  | actividades internas de Marketing.
  |
  */

  myMarketingTasks: async () =>
    (
      await api.get(
        '/tccwork/marketing/my-tasks'
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | ACTUALIZAR MI ACTIVIDAD DE MARKETING
  |--------------------------------------------------------------------------
  */

  updateMyMarketingTask: async (
    marketingTaskId,
    payload
  ) =>
    (
      await api.patch(
        `/tccwork/marketing/my-tasks/${marketingTaskId}`,
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | CREAR ACTIVIDAD DE MARKETING
  |--------------------------------------------------------------------------
  |
  | Admin / Subadmin
  |
  */

  createMarketingTask: async (
    payload
  ) =>
    (
      await api.post(
        '/tccwork/marketing',
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | EDITAR ACTIVIDAD DE MARKETING
  |--------------------------------------------------------------------------
  */

  updateMarketingTask: async (
    marketingTaskId,
    payload
  ) =>
    (
      await api.put(
        `/tccwork/marketing/${marketingTaskId}`,
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | ELIMINAR ACTIVIDAD DE MARKETING
  |--------------------------------------------------------------------------
  */

  deleteMarketingTask: async (
    marketingTaskId
  ) =>
    (
      await api.delete(
        `/tccwork/marketing/${marketingTaskId}`
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | APROBAR ACTIVIDAD PARA PAGO
  |--------------------------------------------------------------------------
  |
  | Al aprobar:
  |
  | - NO sale dinero todavía.
  | - El monto queda comprometido.
  |
  */

  approveMarketingTask: async (
    marketingTaskId
  ) =>
    (
      await api.patch(
        `/tccwork/marketing/${marketingTaskId}/approve`
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | PAGAR ACTIVIDAD DE MARKETING
  |--------------------------------------------------------------------------
  |
  | Aquí sí se genera un débito real del Fondo Global.
  |
  */

  payMarketingTask: async (
    marketingTaskId,
    payload = {}
  ) =>
    (
      await api.post(
        `/tccwork/marketing/${marketingTaskId}/pay`,
        payload
      )
    ).data,



  /*
  |--------------------------------------------------------------------------
  | VENTAS
  |--------------------------------------------------------------------------
  */

  salesOverview: async (
    params = {}
  ) =>
    (
      await api.get(
        '/tccwork/sales',
        {
          params,
        }
      )
    ).data,

  salesSellers: async () =>
    (
      await api.get(
        '/tccwork/sales/sellers'
      )
    ).data,

  salesAvailableProjects: async () =>
    (
      await api.get(
        '/tccwork/sales/available-projects'
      )
    ).data,

  confirmSalesProject: async (
    payload
  ) =>
    (
      await api.post(
        '/tccwork/sales/confirmations',
        payload
      )
    ).data,

  syncSalesCommissionEligibility: async (
    commissionId
  ) =>
    (
      await api.patch(
        `/tccwork/sales/commissions/${commissionId}/eligibility`
      )
    ).data,

  paySalesCommission: async (
    commissionId,
    payload
  ) =>
    (
      await api.post(
        `/tccwork/sales/commissions/${commissionId}/pay`,
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | FINANZAS
  |--------------------------------------------------------------------------
  */

  financeOverview: async () =>
    (
      await api.get(
        '/tccwork/finance'
      )
    ).data,

  finance: async (id) =>
    (
      await api.get(
        `/tccwork/projects/${id}/finance`
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | PAGOS DEL CLIENTE
  |--------------------------------------------------------------------------
  */

  registerClientPayment: async (
    id,
    payload
  ) =>
    (
      await api.post(
        `/tccwork/projects/${id}/client-payments`,
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | LIQUIDACIONES DEL EQUIPO
  |--------------------------------------------------------------------------
  */

  generateSettlements: async (id) =>
    (
      await api.post(
        `/tccwork/projects/${id}/role-settlements`
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | PAGOS AL EQUIPO
  |--------------------------------------------------------------------------
  */

  registerTeamPayment: async (
    id,
    payload
  ) =>
    (
      await api.post(
        `/tccwork/role-settlements/${id}/payments`,
        payload
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | PERFIL
  |--------------------------------------------------------------------------
  */

  updateProfile: async (payload) =>
    (
      await api.put(
        '/tccwork/profile',
        payload
      )
    ).data,

  changeMyPassword: async (
    payload
  ) =>
    (
      await api.put(
        '/tccwork/profile/password',
        payload
      )
    ).data,

  updateAvatar: async (
    formData
  ) =>
    (
      await api.post(
        '/tccwork/profile/avatar',
        formData,
        {
          headers: {
            'Content-Type':
              'multipart/form-data',
          },
        }
      )
    ).data,


  /*
  |--------------------------------------------------------------------------
  | NOTIFICACIONES
  |--------------------------------------------------------------------------
  */

  notifications: async () =>
    (
      await api.get(
        '/tccwork/notifications'
      )
    ).data,

  markNotificationRead: async (
    notificationId
  ) =>
    (
      await api.patch(
        `/tccwork/notifications/${notificationId}/read`
      )
    ).data,

  markAllNotificationsRead: async () =>
    (
      await api.patch(
        '/tccwork/notifications/read-all'
      )
    ).data,


//visitas al sitio web

getSiteAnalytics: async (days = 7) => {
  const response = await api.get(
    `/tccwork/analytics/site?days=${days}`
  );

  return response.data;
},




};


