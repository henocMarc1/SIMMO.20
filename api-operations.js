// Patch pour remplacer les opérations Firebase par des appels API

document.addEventListener('DOMContentLoaded', async function() {
    const checkAuthResult = await fetch('/api/check-auth');
    const authData = await checkAuthResult.json();
    
    if (authData.authenticated && authData.username) {
        const userNameElement = document.getElementById('userName');
        const userAvatarElement = document.getElementById('userAvatar');
        
        if (userNameElement) {
            userNameElement.textContent = authData.username;
        }
        if (userAvatarElement) {
            userAvatarElement.textContent = authData.username.charAt(0).toUpperCase();
        }
    }
});

if (typeof PaymentManager !== 'undefined') {
    const originalAddMember = PaymentManager.prototype.addMember;
    PaymentManager.prototype.addMember = async function() {
        const name = document.getElementById('memberName').value;
        const email = document.getElementById('memberEmail').value;
        const phone = document.getElementById('memberPhone').value;
        const selectedLots = Array.from(document.getElementById('memberLots').selectedOptions).map(option => option.value);
        const paymentDuration = parseInt(document.getElementById('paymentDuration').value);

        try {
            const result = await API.addMember({
                name,
                email,
                phone,
                lots: selectedLots,
                duration: paymentDuration
            });

            await this.loadFromAPI();
            this.closeModal();
            this.showNotification('Membre ajouté avec succès!', 'success');
        } catch (error) {
            this.showNotification('Erreur lors de l\'ajout du membre', 'error');
        }
    };

    PaymentManager.prototype.addPayment = async function() {
        const memberId = document.getElementById('paymentMember')?.value;
        const amount = parseFloat(document.getElementById('paymentAmount')?.value);
        const date = document.getElementById('paymentDate')?.value;
        const month = new Date(date).toISOString().slice(0, 7);

        if (memberId && amount && date) {
            try {
                await API.addPayment({
                    member_id: memberId,
                    amount,
                    date,
                    month
                });

                await this.loadFromAPI();
                this.closeModal();
                this.showNotification('Paiement ajouté avec succès!', 'success');
            } catch (error) {
                this.showNotification('Erreur lors de l\'ajout du paiement', 'error');
            }
        }
    };

    PaymentManager.prototype.addLot = async function() {
        const name = document.getElementById('lotName').value;
        const price = parseFloat(document.getElementById('lotPrice').value);
        const description = document.getElementById('lotDescription').value;
        const location = document.getElementById('lotLocation').value;
        const status = document.getElementById('lotStatus')?.value || 'Disponible';

        try {
            await API.addLot({
                name,
                description,
                location,
                price,
                status
            });

            await this.loadFromAPI();
            this.closeModal();
            this.showNotification('Lot ajouté avec succès!', 'success');
        } catch (error) {
            this.showNotification('Erreur lors de l\'ajout du lot', 'error');
        }
    };

    PaymentManager.prototype.deleteMember = async function(memberId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce membre ?')) {
            try {
                await API.deleteMember(memberId);
                await this.loadFromAPI();
                this.showNotification('Membre supprimé avec succès!', 'success');
            } catch (error) {
                this.showNotification('Erreur lors de la suppression du membre', 'error');
            }
        }
    };

    PaymentManager.prototype.deletePayment = async function(paymentId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce paiement ?')) {
            try {
                await API.deletePayment(paymentId);
                await this.loadFromAPI();
                this.showNotification('Paiement supprimé avec succès!', 'success');
            } catch (error) {
                this.showNotification('Erreur lors de la suppression du paiement', 'error');
            }
        }
    };

    PaymentManager.prototype.deleteLot = async function(lotId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce lot ?')) {
            try {
                await API.deleteLot(lotId);
                await this.loadFromAPI();
                this.showNotification('Lot supprimé avec succès!', 'success');
            } catch (error) {
                this.showNotification('Erreur lors de la suppression du lot', 'error');
            }
        }
    };
}
