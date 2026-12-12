const API_URL = "/api";

export async function saveScore(playerName, score) {

    try {

        const response = await fetch(
            `${API_URL}/scores`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    playerName,
                    score
                })
            }
        );

        if (!response.ok) {
            throw new Error("Ошибка сохранения");
        }

        return await response.json();

    } catch (error) {

        console.error("Save score error:", error);

        return null;
    }

}

export async function getLeaderboard() {

    try {

        const response = await fetch(
            `${API_URL}/scores`
        );

        if (!response.ok) {
            throw new Error("Ошибка загрузки рекордов");
        }

        return await response.json();

    } catch (error) {

        console.error("Leaderboard error:", error);

        return [];
    }

}