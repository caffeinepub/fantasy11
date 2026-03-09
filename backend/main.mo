import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public type PlayerRole = {
    #batsman;
    #bowler;
    #allrounder;
    #wicketkeeper;
  };

  public type MatchStatus = {
    #upcoming;
    #live;
    #completed;
  };

  public type Match = {
    id : Nat;
    team1 : Text;
    team2 : Text;
    startTime : Nat;
    status : MatchStatus;
  };

  module Match {
    public func compareById(a : Match, b : Match) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  public type Player = {
    id : Nat;
    name : Text;
    role : PlayerRole;
    credit : Nat;
  };

  module Player {
    public func compareById(a : Player, b : Player) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  public type Contest = {
    id : Nat;
    matchId : Nat;
    entryFee : Nat;
    prizePool : Nat;
  };

  public type UserEntry = {
    id : Nat;
    contestId : Nat;
    matchId : Nat;
    user : Principal;
    playerIds : [Nat];
    score : Nat;
  };

  let matches = Map.empty<Nat, Match>();
  let players = Map.empty<Nat, Player>();
  let contests = Map.empty<Nat, Contest>();
  let userEntries = Map.empty<Nat, UserEntry>();

  var nextMatchId = 1;
  var nextPlayerId = 1;
  var nextContestId = 1;
  var nextEntryId = 1;

  // Admin functions to seed demo data (no external API integration)
  public shared ({ caller }) func createDemoData() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can seed data");
    };

    let match1 : Match = {
      id = nextMatchId;
      team1 = "India";
      team2 = "Australia";
      startTime = 1620000000;
      status = #upcoming;
    };
    matches.add(nextMatchId, match1);
    nextMatchId += 1;

    let player1 : Player = {
      id = nextPlayerId;
      name = "Virat Kohli";
      role = #batsman;
      credit = 9;
    };
    players.add(nextPlayerId, player1);
    nextPlayerId += 1;

    let contest1 : Contest = {
      id = nextContestId;
      matchId = 1;
      entryFee = 50;
      prizePool = 1000;
    };
    contests.add(nextContestId, contest1);
    nextContestId += 1;
  };

  // Core user flows - public read access for browsing
  public query ({ caller }) func getMatches() : async [Match] {
    matches.values().toArray().sort(Match.compareById);
  };

  public query ({ caller }) func getContestsByMatch(matchId : Nat) : async [Contest] {
    contests.values().toArray().filter(func(c) { c.matchId == matchId });
  };

  public query ({ caller }) func getPlayers() : async [Player] {
    players.values().toArray().sort(Player.compareById);
  };

  // Team building with validations
  public shared ({ caller }) func submitTeam(contestId : Nat, playerIds : [Nat]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit teams");
    };

    // Validate team size
    if (playerIds.size() != 11) {
      Runtime.trap("Team must have exactly 11 players");
    };

    // Validate role constraints
    var batsmen = 0;
    var bowlers = 0;
    var allrounders = 0;
    var wicketkeepers = 0;
    var totalCredits = 0;

    for (pid in playerIds.values()) {
      switch (players.get(pid)) {
        case (null) { Runtime.trap("Invalid player ID") };
        case (?player) {
          switch (player.role) {
            case (#batsman) { batsmen += 1 };
            case (#bowler) { bowlers += 1 };
            case (#allrounder) { allrounders += 1 };
            case (#wicketkeeper) { wicketkeepers += 1 };
          };
          totalCredits += player.credit;
        };
      };
    };

    if (batsmen < 3 or batsmen > 6) {
      Runtime.trap("Must have 3-6 batsmen");
    };
    if (bowlers < 3 or bowlers > 6) {
      Runtime.trap("Must have 3-6 bowlers");
    };
    if (allrounders < 1 or allrounders > 4) {
      Runtime.trap("Must have 1-4 allrounders");
    };
    if (wicketkeepers < 1 or wicketkeepers > 2) {
      Runtime.trap("Must have 1-2 wicketkeepers");
    };
    if (totalCredits > 100) {
      Runtime.trap("Total credits cannot exceed 100");
    };

    // Validate contest exists
    switch (contests.get(contestId)) {
      case (null) { Runtime.trap("Invalid contest ID") };
      case (?contest) {
        // Save entry
        let entry : UserEntry = {
          id = nextEntryId;
          contestId;
          matchId = contest.matchId;
          user = caller;
          playerIds;
          score = 0;
        };
        userEntries.add(nextEntryId, entry);
        nextEntryId += 1;
      };
    };
  };

  // Fetch user entries - only caller's own entries
  public query ({ caller }) func getUserEntries() : async [UserEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their entries");
    };
    userEntries.values().toArray().filter(func(e) { e.user == caller });
  };

  // Public leaderboard - anyone can view contest results
  public query ({ caller }) func getLeaderboard(contestId : Nat) : async [UserEntry] {
    let entries = userEntries.values().toArray().filter(
      func(e) { e.contestId == contestId }
    );

    entries.sort(
      func(a, b) { Nat.compare(b.score, a.score) }
    );
  };

  // Admin scoring
  public shared ({ caller }) func submitMatchResults(matchId : Nat, playerScores : [(Nat, Nat)]) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can submit results");
    };

    // Update player scores temporarily (not persistent in this MVP)
    let tempScores = Map.empty<Nat, Nat>();
    for ((pid, score) in playerScores.values()) {
      tempScores.add(pid, score);
    };

    // Recalculate entry scores for this match
    let updatedEntries = userEntries.map<Nat, UserEntry, UserEntry>(
      func(_id, entry) {
        if (entry.matchId != matchId) {
          return entry;
        };
        var totalScore = 0;
        for (pid in entry.playerIds.values()) {
          switch (tempScores.get(pid)) {
            case (null) {};
            case (?score) { totalScore += score };
          };
        };
        {
          id = entry.id;
          contestId = entry.contestId;
          matchId = entry.matchId;
          user = entry.user;
          playerIds = entry.playerIds;
          score = totalScore;
        };
      }
    );

    userEntries.clear();
    for ((id, entry) in updatedEntries.entries()) {
      userEntries.add(id, entry);
    };
  };

  // Admin-only detailed leaderboard endpoint
  public query ({ caller }) func getAdminLeaderboard(contestId : Nat) : async [UserEntry] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view admin leaderboard");
    };

    let entries = userEntries.values().toArray().filter(
      func(e) { e.contestId == contestId }
    );

    entries.sort(
      func(a, b) { Nat.compare(b.score, a.score) }
    );
  };
};
