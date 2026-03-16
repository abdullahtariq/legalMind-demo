export class BrowserAuthService {
    getUser;
    constructor(getUser) {
        this.getUser = getUser;
    }
    async getCurrentUser() {
        return this.getUser();
    }
}
