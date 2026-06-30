export const messages = {
  common: {
    empty: '\u2014',
  },
  audit: {
    title: 'Auditor\u00eda',
    action: 'Acci\u00f3n',
  },
  navigation: {
    audit: 'Auditor\u00eda',
  },
  requests: {
    articles: 'Art\u00edculos',
    addArticle: 'Agregar art\u00edculo',
    editArticle: 'Editar art\u00edculo',
    deleteArticle: 'Eliminar art\u00edculo',
    description: 'Descripci\u00f3n',
    purpose: 'Destino / Prop\u00f3sito',
    describeArticles: 'Describe el uso de los art\u00edculos...',
    noArticles: 'Sin art\u00edculos. Agrega al menos uno antes de emitir.',
    autoAssignApplicant: 'Se asignar\u00e1 autom\u00e1ticamente a todos los art\u00edculos',
    cancellationReason: 'Motivo cancelaci\u00f3n',
    deleteDraftPrompt: '\u00bfEliminar este borrador? Se mover\u00e1 a la Papelera y podr\u00e1s recuperarlo desde ah\u00ed.',
    deleteFolioPrompt: (folio: string | null) => `\u00bfEliminar el folio ${folio}? Se mover\u00e1 a la Papelera y podr\u00e1s recuperarlo desde ah\u00ed.`,
    deleteArticlePrompt: (description?: string) => `\u00bfEliminar "${description ?? ''}"?`,
  },
  suppliers: {
    createFirst: 'Crea el primer proveedor con el bot\u00f3n de arriba.',
    deactivatePrompt: (name?: string) => `\u00bfDesactivar "${name ?? ''}"? Podr\u00e1s reactivarlo desde el listado.`,
    reactivatePrompt: (name?: string) => `\u00bfReactivar "${name ?? ''}"?`,
  },
  users: {
    minPassword: 'M\u00ednimo 8 caracteres',
    password: 'Contrase\u00f1a',
    phone: 'Tel\u00e9fono',
  },
  trash: {
    emptyTitle: 'Papelera vac\u00eda',
    deleteOnePrompt: (folio?: string | null) => `\u00bfEliminar ${folio ?? 'este borrador'} de forma permanente? No se puede deshacer.`,
    deleteSelectedPrompt: (count: number) => `\u00bfEliminar permanentemente las ${count} solicitudes seleccionadas? Esta acci\u00f3n no se puede deshacer.`,
    emptyTrashPrompt: '\u00bfEliminar permanentemente TODAS las solicitudes eliminadas? Esta acci\u00f3n no se puede deshacer.',
  },
  dashboard: {
    noRequestsYet: 'No hay solicitudes a\u00fan.',
  },
} as const;