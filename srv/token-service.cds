
service TokenService {

  action getToken(
    userName : String,
    password : String
  ) returns String;

}