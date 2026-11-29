// Ajout (2026) : variante de FindMoves avec une profondeur de recherche réglable.
// Fichier dérivé de GNU Backgammon / bgweb-api, distribué sous licence GPL v3.
package gnubg

// FindMovesPlies évalue tous les coups légaux avec nPlies demi-coups de réflexion
// (0 = réseau de neurones seul, 2 = niveau d'analyse habituel de GNU Backgammon).
func FindMovesPlies(board TanBoard, dice [2]int, player int, nPlies int) (MoveList, error) {
	var pml = _MoveList{}
	var aamf = &_MOVEFILTER_NORMAL
	var anBoard _TanBoard
	if player == 1 {
		anBoard = _TanBoard{board[1], board[0]}
	} else {
		anBoard = _TanBoard{board[0], board[1]}
	}
	var pci = &_CubeInfo{
		nCube:         1,
		fCubeOwner:    -1,
		fMove:         player,
		nMatchTo:      0,
		anScore:       [2]int{0, 0},
		fCrawford:     false,
		fJacoby:       true,
		fBeavers:      true,
		arGammonPrice: [4]float32{0, 0, 0, 0},
		bgv:           _VARIATION_STANDARD,
	}
	var pec = &_EvalContext{
		fCubeful:       false,
		nPlies:         nPlies,
		fUsePrune:      true,
		fDeterministic: true,
		rNoise:         0,
	}
	if err := findnSaveBestMoves(&pml, dice[0], dice[1], anBoard, nil, 0, pci, pec, aamf); err != nil {
		return nil, err
	}
	return pml, nil
}
