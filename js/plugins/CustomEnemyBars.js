//=============================================================================
// Custom Enemy Bars Plugin
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Displays custom health, mana (MP), technical points (TP), and turn progress bars for enemies in battle.
 * @url https://github.com/yourgithubusername/your-repo-url
 *
 * @param HP Color
 * @text HP Bar Color
 * @desc Text color index for the HP bar.
 * @type number
 * @default 2
 *
 * @param MP Color
 * @text MP Bar Color
 * @desc Text color index for the MP (Mana) bar.
 * @type number
 * @default 3
 *
 * @param TP Color
 * @text TP Bar Color
 * @desc Text color index for the TP (Technical Points) bar.
 * @type number
 * @default 4
 *
 * @param Turn Progress Color
 * @text Turn Progress Bar Color
 * @desc Text color index for the Turn Progress bar.
 * @type number
 * @default 5
 *
 * @param HP Bar Height
 * @text HP Bar Height
 * @desc Height of the HP bar.
 * @type number
 * @default 10
 *
 * @param MP Bar Height
 * @text MP Bar Height
 * @desc Height of the MP (Mana) bar.
 * @type number
 * @default 8
 *
 * @param TP Bar Height
 * @text TP Bar Height
 * @desc Height of the TP (Technical Points) bar.
 * @type number
 * @default 6
 *
 * @param Turn Progress Bar Height
 * @text Turn Progress Bar Height
 * @desc Height of the Turn Progress bar.
 * @type number
 * @default 6
 */

(() => {
    const pluginName = 'CustomEnemyBars';
    const parameters = PluginManager.parameters(pluginName);
    const hpColor = Number(parameters['HP Color'] || 2);
    const mpColor = Number(parameters['MP Color'] || 3);
    const tpColor = Number(parameters['TP Color'] || 4);
    const turnProgressColor = Number(parameters['Turn Progress Color'] || 5);
    const hpBarHeight = Number(parameters['HP Bar Height'] || 10);
    const mpBarHeight = Number(parameters['MP Bar Height'] || 8);
    const tpBarHeight = Number(parameters['TP Bar Height'] || 6);
    const turnProgressBarHeight = Number(parameters['Turn Progress Bar Height'] || 6);

    // Extend Scene_Battle to add enemy bars
    const _Scene_Battle_createSpriteset = Scene_Battle.prototype.createSpriteset;
    Scene_Battle.prototype.createSpriteset = function() {
        _Scene_Battle_createSpriteset.call(this);
        this.createEnemyBars();
    };

    // Function to create enemy bars
    Scene_Battle.prototype.createEnemyBars = function() {
        this._enemyBars = [];
        const enemies = $gameTroop.members();
        for (const enemy of enemies) {
            const bar = new EnemyBar(enemy, hpColor, mpColor, tpColor, turnProgressColor, hpBarHeight, mpBarHeight, tpBarHeight, turnProgressBarHeight);
            this._enemyBars.push(bar);
            this._spriteset.addChild(bar);
        }
    };

    // EnemyBar class definition
    class EnemyBar extends Sprite {
        constructor(enemy, hpColor, mpColor, tpColor, turnProgressColor, hpBarHeight, mpBarHeight, tpBarHeight, turnProgressBarHeight) {
            super();
            this.initMembers(enemy, hpColor, mpColor, tpColor, turnProgressColor);
            this.createBars(hpBarHeight, mpBarHeight, tpBarHeight, turnProgressBarHeight);
            this.updatePosition();
        }

        initMembers(enemy, hpColor, mpColor, tpColor, turnProgressColor) {
            this._enemy = enemy;
            this._hpBar = null;
            this._mpBar = null;
            this._tpBar = null;
            this._turnProgressBar = null;
            this._hpColor = hpColor;
            this._mpColor = mpColor;
            this._tpColor = tpColor;
            this._turnProgressColor = turnProgressColor;
        }

        createBars(hpBarHeight, mpBarHeight, tpBarHeight, turnProgressBarHeight) {
            this._turnProgressBar = this.createBar(this._turnProgressColor, turnProgressBarHeight);
            this._hpBar = this.createBar(this._hpColor, hpBarHeight);
            this._mpBar = this.createBar(this._mpColor, mpBarHeight);
            this._tpBar = this.createBar(this._tpColor, tpBarHeight);
            this.addChild(this._turnProgressBar);
            this.addChild(this._hpBar);
            this.addChild(this._mpBar);
            this.addChild(this._tpBar);

        }

        createBar(color, height) {
            const barContainer = new Sprite();

            // Background (missing) bar
            const missingBar = new Sprite();
            missingBar.bitmap = new Bitmap(100, height);
            missingBar.bitmap.fillAll(ColorManager.textColor(15)); // Change color index as desired
            barContainer.addChild(missingBar);

            // Foreground (filled) bar
            const filledBar = new Sprite();
            filledBar.bitmap = new Bitmap(100, height);
            filledBar.bitmap.fillAll(ColorManager.textColor(color));
            barContainer.addChild(filledBar);

            return barContainer;
        }

        update() {
            super.update();
            this.updateBars();
        }

       updateBars() {
    if (this._enemy && this._enemy.isDead()) {
        // If enemy is dead, hide all bars
        this.visible = false;
    } else {
        // If enemy is alive or status is unknown, ensure bars are visible
        this.visible = true;

        const maxTurnProgressWidth = this._turnProgressBar.children[0].bitmap.width;
        const maxHpWidth = this._hpBar.children[0].bitmap.width;
        const maxMpWidth = this._mpBar.children[0].bitmap.width;
        const maxTpWidth = this._tpBar.children[0].bitmap.width;

        const hpWidth = Math.floor(maxHpWidth * this._enemy.hpRate());
        const mpWidth = Math.floor(maxMpWidth * this._enemy.mpRate());
        const tpWidth = Math.floor(maxTpWidth * this._enemy.tpRate());

        this._hpBar.children[1].setFrame(0, 0, hpWidth, this._hpBar.children[1].bitmap.height);
        this._mpBar.children[1].setFrame(0, 0, mpWidth, this._mpBar.children[1].bitmap.height);
        this._tpBar.children[1].setFrame(0, 0, tpWidth, this._tpBar.children[1].bitmap.height);

        if (this._enemy && typeof this._enemy.tpbChargeTime !== 'undefined') {
            const turnProgressWidth = Math.floor(maxTurnProgressWidth * this._enemy.tpbChargeTime());
            this._turnProgressBar.children[1].setFrame(0, 0, turnProgressWidth, this._turnProgressBar.children[1].bitmap.height);
        } else {
            // Handle scenario where tpbChargeTime is not available
            console.warn('TPB charge time not available for enemy:', this._enemy);
        }
    }
}

        updatePosition() {
            const offsetY = -50; // Vertical offset for the entire bar set
            const spacing = 2; // Vertical spacing between bars (adjust as needed)

            this._hpBar.x = this._enemy.screenX();
            this._hpBar.y = this._enemy.screenY() + offsetY;

            this._mpBar.x = this._hpBar.x;
            this._mpBar.y = this._hpBar.y + this._hpBar.children[0].bitmap.height + spacing;

            this._tpBar.x = this._hpBar.x;
            this._tpBar.y = this._mpBar.y + this._mpBar.children[0].bitmap.height + spacing;

            this._turnProgressBar.x = this._hpBar.x;
            this._turnProgressBar.y = this._hpBar.y - spacing - turnProgressBarHeight;
        }
    }
})();
