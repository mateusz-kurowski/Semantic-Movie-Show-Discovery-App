import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
	account: {
		user: r.one.user({
			from: r.account.userId,
			to: r.user.id,
		}),
	},
	user: {
		accounts: r.many.account(),
		sessions: r.many.session(),
		moviesViaUsermoviefavorite: r.many.movie({
			alias: "movie_id_user_id_via_usermoviefavorite",
		}),
		usermoviefavorites: r.many.usermoviefavorite(),
		moviesViaUsermovierating: r.many.movie({
			alias: "movie_id_user_id_via_usermovierating",
		}),
		usermovieratings: r.many.usermovierating(),
		moviesViaUsermoviewatchlist: r.many.movie({
			alias: "movie_id_user_id_via_usermoviewatchlist",
		}),
		usermoviewatchlists: r.many.usermoviewatchlist(),
	},
	messages: {
		chat: r.one.chats({
			from: r.messages.chatId,
			to: r.chats.id,
		}),
	},
	chats: {
		messages: r.many.messages(),
	},
	company: {
		movies: r.many.movie({
			from: r.company.id.through(r.moviecompanylink.companyId),
			to: r.movie.id.through(r.moviecompanylink.movieId),
		}),
		moviecompanylinks: r.many.moviecompanylink(),
	},
	movie: {
		companies: r.many.company(),
		moviecompanylinks: r.many.moviecompanylink(),
		countries: r.many.country(),
		moviecountrylinks: r.many.moviecountrylink(),
		genres: r.many.genre(),
		moviegenrelinks: r.many.moviegenrelink(),
		keywords: r.many.keyword(),
		moviekeywordlinks: r.many.moviekeywordlink(),
		languages: r.many.language(),
		movielanguagelinks: r.many.movielanguagelink(),
		usersViaUsermoviefavorite: r.many.user({
			from: r.movie.id.through(r.usermoviefavorite.movieId),
			to: r.user.id.through(r.usermoviefavorite.userId),
			alias: "movie_id_user_id_via_usermoviefavorite",
		}),
		usermoviefavorites: r.many.usermoviefavorite(),
		usersViaUsermovierating: r.many.user({
			from: r.movie.id.through(r.usermovierating.movieId),
			to: r.user.id.through(r.usermovierating.userId),
			alias: "movie_id_user_id_via_usermovierating",
		}),
		usermovieratings: r.many.usermovierating(),
		usersViaUsermoviewatchlist: r.many.user({
			from: r.movie.id.through(r.usermoviewatchlist.movieId),
			to: r.user.id.through(r.usermoviewatchlist.userId),
			alias: "movie_id_user_id_via_usermoviewatchlist",
		}),
		usermoviewatchlists: r.many.usermoviewatchlist(),
		watchlists: r.many.watchlist(),
	},
	moviecompanylink: {
		company: r.one.company({
			from: r.moviecompanylink.companyId,
			to: r.company.id,
		}),
		movie: r.one.movie({
			from: r.moviecompanylink.movieId,
			to: r.movie.id,
		}),
	},
	country: {
		movies: r.many.movie({
			from: r.country.id.through(r.moviecountrylink.countryId),
			to: r.movie.id.through(r.moviecountrylink.movieId),
		}),
		moviecountrylinks: r.many.moviecountrylink(),
	},
	moviecountrylink: {
		country: r.one.country({
			from: r.moviecountrylink.countryId,
			to: r.country.id,
		}),
		movie: r.one.movie({
			from: r.moviecountrylink.movieId,
			to: r.movie.id,
		}),
	},
	genre: {
		movies: r.many.movie({
			from: r.genre.id.through(r.moviegenrelink.genreId),
			to: r.movie.id.through(r.moviegenrelink.movieId),
		}),
		moviegenrelinks: r.many.moviegenrelink(),
	},
	moviegenrelink: {
		genre: r.one.genre({
			from: r.moviegenrelink.genreId,
			to: r.genre.id,
		}),
		movie: r.one.movie({
			from: r.moviegenrelink.movieId,
			to: r.movie.id,
		}),
	},
	keyword: {
		movies: r.many.movie({
			from: r.keyword.id.through(r.moviekeywordlink.keywordId),
			to: r.movie.id.through(r.moviekeywordlink.movieId),
		}),
		moviekeywordlinks: r.many.moviekeywordlink(),
	},
	moviekeywordlink: {
		keyword: r.one.keyword({
			from: r.moviekeywordlink.keywordId,
			to: r.keyword.id,
		}),
		movie: r.one.movie({
			from: r.moviekeywordlink.movieId,
			to: r.movie.id,
		}),
	},
	language: {
		movies: r.many.movie({
			from: r.language.id.through(r.movielanguagelink.languageId),
			to: r.movie.id.through(r.movielanguagelink.movieId),
		}),
		movielanguagelinks: r.many.movielanguagelink(),
	},
	movielanguagelink: {
		language: r.one.language({
			from: r.movielanguagelink.languageId,
			to: r.language.id,
		}),
		movie: r.one.movie({
			from: r.movielanguagelink.movieId,
			to: r.movie.id,
		}),
	},
	session: {
		user: r.one.user({
			from: r.session.userId,
			to: r.user.id,
		}),
	},
	usermoviefavorite: {
		movie: r.one.movie({
			from: r.usermoviefavorite.movieId,
			to: r.movie.id,
		}),
		user: r.one.user({
			from: r.usermoviefavorite.userId,
			to: r.user.id,
		}),
	},
	usermovierating: {
		movie: r.one.movie({
			from: r.usermovierating.movieId,
			to: r.movie.id,
		}),
		user: r.one.user({
			from: r.usermovierating.userId,
			to: r.user.id,
		}),
	},
	usermoviewatchlist: {
		movie: r.one.movie({
			from: r.usermoviewatchlist.movieId,
			to: r.movie.id,
		}),
		user: r.one.user({
			from: r.usermoviewatchlist.userId,
			to: r.user.id,
		}),
	},
	watchlist: {
		movie: r.one.movie({
			from: r.watchlist.movie_id,
			to: r.movie.id,
		}),
	},
}));
