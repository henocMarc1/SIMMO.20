const API = {
  async getMembers() {
    const response = await fetch('/api/members');
    if (!response.ok) throw new Error('Failed to fetch members');
    return await response.json();
  },

  async addMember(memberData) {
    const response = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(memberData)
    });
    if (!response.ok) throw new Error('Failed to add member');
    return await response.json();
  },

  async updateMember(id, memberData) {
    const response = await fetch(`/api/members/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(memberData)
    });
    if (!response.ok) throw new Error('Failed to update member');
    return await response.json();
  },

  async deleteMember(id) {
    const response = await fetch(`/api/members/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete member');
    return await response.json();
  },

  async getPayments() {
    const response = await fetch('/api/payments');
    if (!response.ok) throw new Error('Failed to fetch payments');
    return await response.json();
  },

  async addPayment(paymentData) {
    const response = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData)
    });
    if (!response.ok) throw new Error('Failed to add payment');
    return await response.json();
  },

  async deletePayment(id) {
    const response = await fetch(`/api/payments/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete payment');
    return await response.json();
  },

  async getLots() {
    const response = await fetch('/api/lots');
    if (!response.ok) throw new Error('Failed to fetch lots');
    return await response.json();
  },

  async addLot(lotData) {
    const response = await fetch('/api/lots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lotData)
    });
    if (!response.ok) throw new Error('Failed to add lot');
    return await response.json();
  },

  async updateLot(id, lotData) {
    const response = await fetch(`/api/lots/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lotData)
    });
    if (!response.ok) throw new Error('Failed to update lot');
    return await response.json();
  },

  async deleteLot(id) {
    const response = await fetch(`/api/lots/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete lot');
    return await response.json();
  },

  async logout() {
    const response = await fetch('/api/logout', {
      method: 'POST'
    });
    if (response.ok) {
      window.location.href = '/login';
    }
  }
};
