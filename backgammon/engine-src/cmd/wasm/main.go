// Point d'entrée WebAssembly du moteur de backgammon (GNU Backgammon, licence GPL v3).
// Expose bg_moves(me, opp, d1, d2, plies) au JavaScript.
package main

import (
	"bgengine/gnubg"
	"embed"
	"encoding/json"
	"io/fs"
	"syscall/js"
)

//go:embed data
var data embed.FS

type out struct {
	Play [][2]int  `json:"play"`
	Eq   float32   `json:"eq"`
	P    []float32 `json:"p"` // win, winG, winBG, loseG, loseBG
}

func main() {
	dataDir, err := fs.Sub(data, "data")
	if err != nil {
		panic(err)
	}
	if err := gnubg.Init(dataDir); err != nil {
		panic(err)
	}
	js.Global().Set("bg_moves", js.FuncOf(moves))
	js.Global().Set("bg_ready", js.ValueOf(true))
	select {}
}

// me, opp : tableaux JSON de 25 entiers (cases 1..24 vues par chaque joueur, puis la barre).
func moves(this js.Value, a []js.Value) interface{} {
	var me, opp [25]int
	if err := json.Unmarshal([]byte(a[0].String()), &me); err != nil {
		return `{"error":"me"}`
	}
	if err := json.Unmarshal([]byte(a[1].String()), &opp); err != nil {
		return `{"error":"opp"}`
	}
	dice := [2]int{a[2].Int(), a[3].Int()}
	plies := a[4].Int()
	pml, err := gnubg.FindMovesPlies(gnubg.TanBoard{me, opp}, dice, 1, plies)
	if err != nil {
		return `{"error":"eval"}`
	}
	n := pml.GetMovesNum()
	res := make([]out, 0, n)
	for i := 0; i < n; i++ {
		m := pml.GetMove(i)
		o := out{Eq: m.GetEquity(), P: []float32{m.GetProbWin(), m.GetProbWinG(), m.GetProbWinBG(), m.GetProbLoseG(), m.GetProbLoseBG()}}
		for j := 0; j < m.GetPlaysNum(); j++ {
			p := m.GetPlay(j)
			o.Play = append(o.Play, [2]int{p[0] + 1, p[1] + 1})
		}
		res = append(res, o)
	}
	b, _ := json.Marshal(res)
	return string(b)
}
