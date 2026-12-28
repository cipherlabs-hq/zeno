package main

import (
	"embed"
	"html/template"
	"log"
	"net/http"
	"net/mail"
)

//go:embed sign_up.gohtml
var files embed.FS

var page = template.Must(template.ParseFS(files, "sign_up.gohtml"))

type signUp struct {
	Email string
	Error string
}

func handleSignUp(w http.ResponseWriter, r *http.Request) {
	form := signUp{Email: r.FormValue("email")}
	if r.Method == http.MethodPost {
		if _, err := mail.ParseAddress(form.Email); err == nil {
			http.Redirect(w, r, "/welcome", http.StatusSeeOther)
			return
		}
		form.Error = "Enter an email address, such as ada@example.com."
		w.WriteHeader(http.StatusUnprocessableEntity)
	}
	if err := page.Execute(w, form); err != nil {
		log.Print(err)
	}
}

func main() {
	http.HandleFunc("/sign-up", handleSignUp)
	log.Fatal(http.ListenAndServe("localhost:8080", nil))
}
