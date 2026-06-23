const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

class YahtzeeGame {
    constructor() {
        this.dice = [0, 0, 0, 0, 0];
        this.rollsLeft = 3;
    }

    // 1〜6のランダムな目を出す
    rollDie() {
        return Math.floor(Math.random() * 6) + 1;
    }

    // 指定されたインデックスのサイコロを振る
    rollDice(keepIndices = []) {
        for (let i = 0; i < 5; i++) {
            if (!keepIndices.includes(i)) {
                this.dice[i] = this.rollDie();
            }
        }
        this.rollsLeft--;
    }

    // 現在のサイコロの状態を表示
    displayDice() {
        console.log(`\n現在のサイコロ: [ ${this.dice.join(' | ')} ]`);
        console.log(`(インデックス:   [ 0 | 1 | 2 | 3 | 4 ] )`);
        console.log(`残りのロール回数: ${this.rollsLeft}`);
    }

    // プレイヤーの入力を処理するメインループ
    playTurn() {
        this.rollDice(); // 最初のロール
        this.askPlayer();
    }

    askPlayer() {
        this.displayDice();

        if (this.rollsLeft === 0) {
            console.log('\n--- ターン終了！この目でスコアを記録します ---');
            this.evaluateHand();
            rl.close();
            return;
        }

        rl.question('\n残したいサイコロのインデックスをスペース区切りで入力してください（例: 0 2 4）\nすべて振り直す場合はそのままEnter、確定する場合は "q" を入力: ', (answer) => {
            const trimmed = answer.trim().toLowerCase();

            if (trimmed === 'q') {
                console.log('\n--- 手役を確定しました ---');
                this.evaluateHand();
                rl.close();
                return;
            }

            let keepIndices = [];
            if (trimmed !== '') {
                keepIndices = trimmed.split(/\s+/).map(Number).filter(num => num >= 0 && num < 5);
            }

            this.rollDice(keepIndices);
            this.askPlayer();
        });
    }

    // 最終的な目の役を判定（簡易版）
    evaluateHand() {
        const counts = {};
        this.dice.forEach(x => counts[x] = (counts[x] || 0) + 1);
        const values = Object.values(counts);
        const uniqueDice = Object.keys(counts).map(Number).sort();

        console.log(`\n最終結果: [ ${this.dice.join(' | ')} ]`);
        console.log('--- 成立している主な役 ---');

        // ヤッツィー（5個すべて同じ）
        if (values.includes(5)) {
            console.log('✨ ヤッツィー (Yahtzee)! [50点]');
        }
        // ラージストレート（5連続の目）
        else if (uniqueDice.length === 5 && (uniqueDice[4] - uniqueDice[0] === 4)) {
            console.log('🔹 ラージ・ストレート (Large Straight) [40点]');
        }
        // スモールストレート（4連続の目）
        else if (this.checkSmallStraight(uniqueDice)) {
            console.log('🔹 スモール・ストレート (Small Straight) [30点]');
        }
        // フルハウス（3個同じ ＋ 2個同じ）
        else if (values.includes(3) && values.includes(2)) {
            console.log('🔹 フルハウス (Full House) [25点]');
        }
        // フォーカード（4個以上同じ）
        else if (values.includes(4)) {
            console.log('🔹 フォー・オブ・ア・カインド (Four of a Kind)');
        }
        // スリーカード（3個以上同じ）
        else if (values.includes(3)) {
            console.log('🔹 スリー・オブ・ア・カインド (Three of a Kind)');
        } else {
            console.log('🔹 役なし（上の部分/チャンスへ）');
        }
        
        const totalSum = this.dice.reduce((a, b) => a + b, 0);
        console.log(`合計目： ${totalSum} 点`);
    }

    // スモールストレートの判定補助
    checkSmallStraight(uniqueDice) {
        const str = uniqueDice.join('');
        return str.includes('1234') || str.includes('2345') || str.includes('3456');
    }
}

// ゲーム開始
console.log('🎲 ヤッツィーへようこそ！ 🎲');
const game = new YahtzeeGame();
game.playTurn();
