import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // State
  type Feedback = {
    feedback : Text;
    submittedBy : Principal;
  };

  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  public type AnalysisResult = {
    imageId : Text;
    metadata : Text;
    expectedLifespan : Float;
    assessment : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let userAnalyses = Map.empty<Principal, [AnalysisResult]>();
  let feedbacks = Map.empty<Principal, Feedback>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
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

  // Analysis Management
  public shared ({ caller }) func saveAnalysis(result : AnalysisResult) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save analysis results");
    };

    let existing = switch (userAnalyses.get(caller)) {
      case (null) { [] };
      case (?results) { results };
    };

    userAnalyses.add(caller, existing.concat([result]));
  };

  public query ({ caller }) func getUserAnalyses() : async [AnalysisResult] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can retrieve analysis results");
    };

    switch (userAnalyses.get(caller)) {
      case (null) { [] };
      case (?results) { results };
    };
  };

  public query ({ caller }) func getAnalysesForUser(user : Principal) : async [AnalysisResult] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view other users' analyses");
    };

    switch (userAnalyses.get(user)) {
      case (null) { [] };
      case (?results) { results };
    };
  };

  // Feedback Management
  public shared ({ caller }) func requestChange(feedback : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit feedback");
    };

    let feedbackEntry : Feedback = {
      feedback;
      submittedBy = caller;
    };

    feedbacks.add(caller, feedbackEntry);
  };

  public query ({ caller }) func getAllFeedback() : async [(Principal, Feedback)] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all feedback");
    };

    feedbacks.entries().toArray();
  };
};

