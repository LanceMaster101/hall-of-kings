// Define the RPG Maker MZ plugin structure
(function() {
    // Array to track replaced member IDs
    let replacedMemberIds = [];

    // Override BattleManager.endTurn to handle party member replacement
    const _BattleManager_endTurn = BattleManager.endTurn;
    BattleManager.endTurn = function() {
        _BattleManager_endTurn.call(this);

        const party = $gameParty.members();

        // Iterate through party members
        for (let i = 0; i < party.length; i++) {
            const actor = party[i];
            
            // Check if actor is dead
            if (actor.isDead()) {
                // Find a replacement actor (skip if already replaced)
                if (!replacedMemberIds.includes(actor.actorId())) {
                    const replacement = findLivingMemberToReplace(party, i);
                    if (replacement) {
                        // Replace dead actor with the living one
                        $gameParty.removeActor(actor.actorId());
                        $gameParty.addActor(replacement.actorId());
			$gameParty.addActor(actor.actorId());
                        replacedMemberIds.push(actor.actorId()); // Track replaced member

                        // Display a message indicating the swap (optional)
                        // displayMessage(`${actor.name()} has been replaced by ${replacement.name()}.`);
                    }
                }
            }
        }
    };

    // Function to find a living member to replace the dead one
    function findLivingMemberToReplace(party, startIndex) {
        for (let i = startIndex + 1; i < party.length; i++) {
            const actor = party[i];
            if (!actor.isDead()) {
                return actor;
            }
        }
        return null; // No suitable replacement found
    }

    // Function to restore replaced members after battle
    function restoreReplacedMembers() {
        const actorsToAdd = [];
        
        // Iterate through replaced member IDs
        for (const memberId of replacedMemberIds) {
            const actor = $gameActors.actor(memberId);
            if (actor && !$gameParty.members().includes(actor)) {
                actorsToAdd.push(actor);
            }
        }

        // Add replaced actors back to the party
        for (const actor of actorsToAdd) {
            $gameParty.addActor(actor.actorId());
        }

        // Clear the array of replaced member IDs
        replacedMemberIds = [];
    }

    // Hook into battle end to restore replaced members
    const _BattleManager_processVictory = BattleManager.processVictory;
    BattleManager.processVictory = function() {
        _BattleManager_processVictory.call(this);
        restoreReplacedMembers(); // Restore replaced members after battle
    };

    // Add any additional plugin functionality here

})();